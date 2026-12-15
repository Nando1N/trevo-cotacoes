"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { bancoDoServidor, bancoDoUsuario } from "@/banco/servidor";
import { exigirPerfil } from "@/banco/sessao";
import type { Retorno } from "@/componentes/formulario";
import { calcular, entradaDa } from "@/cotacao/calcular";
import type { Escolhas, Retrato } from "@/cotacao/retrato";
import { ESTADOS, ETAPAS, soDigitos } from "@/formato";
import type { Json } from "@/banco/tipos";
import type { ResultadoDaCotacao } from "@/motor/tipos";

const texto = (rotulo: string) => z.string().trim().min(1, `Preencha ${rotulo}.`).max(200);
const opcional = z
  .string()
  .trim()
  .transform((v) => v || null);

const Negociacao = z.object({
  cliente_nome: texto("o nome do cliente"),
  cliente_celular: z
    .string()
    .transform((v) => soDigitos(v).replace(/^55(?=\d{10,11}$)/, ""))
    .refine((v) => /^\d{10,11}$/.test(v), "Informe o celular com DDD."),
  cliente_email: opcional.refine((v) => !v || z.email().safeParse(v).success, "Confira o e-mail do cliente."),
  placa: opcional
    .transform((v) => v?.toUpperCase().replace(/[^A-Z0-9]/g, "") || null)
    .refine((v) => !v || /^[A-Z]{3}\d[A-Z0-9]\d{2}$/.test(v), "Confira a placa. Exemplo: ABC1D23."),
  tipo: z.enum(["carro", "moto", "caminhao"], "Escolha carro, moto ou caminhão."),
  marca: texto("a marca"),
  modelo: texto("o modelo"),
  ano_modelo: opcional
    .transform((v) => (v ? Number(v) : null))
    .refine((v) => v === null || (Number.isInteger(v) && v >= 1900 && v <= 2100), "Confira o ano do modelo."),
  valor_fipe_centavos: z
    .string()
    .transform(Number)
    .refine((v) => Number.isSafeInteger(v) && v > 0, "Informe o valor FIPE do veículo."),
  uf: opcional.refine((v) => !v || v in ESTADOS, "Escolha o estado de circulação."),
});

const lerNegociacao = (dados: FormData) =>
  Negociacao.safeParse(
    Object.fromEntries(Object.keys(Negociacao.shape).map((campo) => [campo, String(dados.get(campo) ?? "")])),
  );

export async function criarNegociacao(_: Retorno, dados: FormData): Promise<Retorno> {
  const perfil = await exigirPerfil();
  const lida = lerNegociacao(dados);
  if (!lida.success) return { erro: lida.error.issues[0].message };
  const banco = await bancoDoUsuario();
  const base_id = perfil.papel === "administrador" ? String(dados.get("base_id") || perfil.base_id) : perfil.base_id;
  const { data, error } = await banco
    .from("negociacoes")
    .insert({ ...lida.data, base_id, vendedor_id: perfil.id })
    .select("id")
    .single();
  if (error) return { erro: "Não foi possível salvar a negociação. Tente de novo." };
  redirect(`/negociacoes/${data.id}/cotar`);
}

export async function editarNegociacao(id: string, _: Retorno, dados: FormData): Promise<Retorno> {
  await exigirPerfil();
  const lida = lerNegociacao(dados);
  if (!lida.success) return { erro: lida.error.issues[0].message };
  const banco = await bancoDoUsuario();
  const { data, error } = await banco.from("negociacoes").update(lida.data).eq("id", id).select("id");
  if (error || !data.length) return { erro: "Não foi possível salvar a negociação. Tente de novo." };
  redirect(`/negociacoes/${id}`);
}

export async function mudarEtapa(id: string, etapa: string, motivo?: string): Promise<Retorno> {
  await exigirPerfil();
  if (!ETAPAS.some((e) => e.id === etapa)) return { erro: "Etapa desconhecida." };
  const motivo_perda = etapa === "perdida" ? motivo?.trim().slice(0, 300) || null : null;
  if (etapa === "perdida" && !motivo_perda) return { erro: "Diga o motivo da perda." };
  const banco = await bancoDoUsuario();
  const { data, error } = await banco.from("negociacoes").update({ etapa, motivo_perda }).eq("id", id).select("id");
  if (error || !data.length) return { erro: "Não foi possível mudar a etapa." };
  revalidatePath("/", "layout");
  return { ok: "Etapa atualizada." };
}

const EscolhasRecebidas = z.object({
  data: z.string(),
  plano: z.string().nullable(),
  adicionais: z.record(z.string(), z.array(z.string())),
  adesoes: z.record(z.string(), z.number()),
  cupom_pct: z.number().nullable(),
});

async function preparar(id: string, recebidas: Escolhas) {
  const escolhas = EscolhasRecebidas.parse(recebidas);
  const banco = await bancoDoUsuario();
  // A permissão do banco decide se esta pessoa enxerga a negociação.
  const { data: negociacao } = await banco
    .from("negociacoes")
    .select("*, perfis!negociacoes_vendedor_id_fkey(nome, whatsapp), bases(nome)")
    .eq("id", id)
    .single();
  if (!negociacao) throw new Error("Negociação não encontrada.");
  return { negociacao, escolhas, resultado: await calcular(banco, entradaDa(negociacao, escolhas)) };
}

export async function verPrevia(id: string, escolhas: Escolhas): Promise<ResultadoDaCotacao> {
  await exigirPerfil();
  return (await preparar(id, escolhas)).resultado;
}

/** O que o vendedor viu na prévia e não pode mudar sem ele saber. */
const valores = (r: ResultadoDaCotacao) =>
  r.status === "ok"
    ? JSON.stringify([
        r.participacao.valor_centavos,
        r.valida_ate,
        r.planos.map((p) => [p.id, p.mensalidade_final_centavos, p.adesao_final_centavos, p.servicos]),
      ])
    : JSON.stringify([r.status, r.status === "erro" ? r.codigo : r.motivo]);

export async function gerarCotacao(
  id: string,
  recebidas: Escolhas,
  previa: ResultadoDaCotacao,
): Promise<{ erro: string; resultado?: ResultadoDaCotacao }> {
  const perfil = await exigirPerfil();
  const { negociacao: n, escolhas, resultado } = await preparar(id, recebidas);
  if (resultado.status === "erro") return { erro: resultado.mensagem, resultado };
  if (valores(resultado) !== valores(previa)) {
    return { erro: "A tabela mudou enquanto você cotava. Confira os valores novos e gere de novo.", resultado };
  }
  const retrato: Retrato = {
    cliente: { nome: n.cliente_nome, celular: n.cliente_celular, email: n.cliente_email },
    veiculo: {
      placa: n.placa,
      tipo: n.tipo,
      marca: n.marca,
      modelo: n.modelo,
      ano_modelo: n.ano_modelo,
      valor_fipe_centavos: n.valor_fipe_centavos,
      uf: n.uf,
    },
    vendedor: { nome: n.perfis.nome, whatsapp: n.perfis.whatsapp },
    cotado_por: perfil.nome,
    base: { id: n.base_id, nome: n.bases.nome },
    data: escolhas.data,
    resultado,
  };
  const { error } = await bancoDoServidor().rpc("gravar_cotacao", {
    p_negociacao: id,
    p_autor: perfil.id,
    p_status: resultado.status,
    p_data: escolhas.data,
    p_valida_ate: (resultado.status === "ok" ? resultado.valida_ate : null) as string,
    p_retrato: retrato as unknown as Json,
  });
  if (error) return { erro: "A cotação não foi gravada. Tente de novo." };
  revalidatePath("/", "layout");
  redirect(`/negociacoes/${id}`);
}

export async function marcarEnviada(cotacao: string): Promise<Retorno> {
  await exigirPerfil();
  const banco = await bancoDoUsuario();
  const { error } = await banco.rpc("marcar_proposta_enviada", { p_cotacao: cotacao });
  if (error) return { erro: "Não foi possível marcar como enviada." };
  revalidatePath("/", "layout");
  return { ok: "Proposta marcada como enviada." };
}
