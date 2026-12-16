"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { bancoDoServidor, bancoDoUsuario } from "@/banco/servidor";
import { exigirAdministrador } from "@/banco/sessao";
import type { Json } from "@/banco/tipos";
import type { Retorno } from "@/componentes/formulario";
import { ESTADOS, soDigitos } from "@/formato";
import { dataValida } from "@/motor/datas";

const campo = (dados: FormData, nome: string) => String(dados.get(nome) ?? "").trim();
const lista = (dados: FormData, nome: string) => dados.getAll(nome).map(String);
const centavos = (dados: FormData, nome: string) => {
  const v = campo(dados, nome);
  return /^\d+$/.test(v) && Number.isSafeInteger(Number(v)) ? Number(v) : null;
};

/** "Centro-Oeste Novo" → centro_oeste_novo. O id nasce do nome e não muda quando o nome muda. */
const idDoNome = (nome: string) =>
  nome
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 60);

type ErroDoBanco = { code?: string; message: string } | null;

/** Traduz a recusa do banco para quem está na tela. */
function explicar(erro: NonNullable<ErroDoBanco>, emUso: string): string {
  switch (erro.code) {
    case "23505":
      return erro.message.includes("vigente_de")
        ? "Já existe uma tabela desta regional começando nesse dia. Escolha outra data."
        : "Já existe um cadastro com esse nome.";
    case "23503":
      return emUso;
    case "23P01":
      return "Duas faixas se encostam. Cada faixa deve começar um centavo depois do fim da anterior.";
    case "23514":
    case "22P02":
      return "Algum valor não é aceito. Confira datas e números.";
    case "42501":
      return "Só o administrador muda a configuração.";
    default:
      return "Não foi possível salvar. Tente de novo.";
  }
}

function concluir(erro: ErroDoBanco, ok: string, emUso = "Este cadastro está em uso."): Retorno {
  if (erro) return { erro: explicar(erro, emUso) };
  revalidatePath("/", "layout");
  return { ok };
}

// Regionais e bases

export async function salvarRegional(id: string | null, _: Retorno, dados: FormData): Promise<Retorno> {
  await exigirAdministrador();
  const nome = campo(dados, "nome");
  const ufs = lista(dados, "ufs").filter((uf) => uf in ESTADOS);
  if (!nome || !idDoNome(nome)) return { erro: "Dê um nome para a regional.", campo: "nome" };
  if (!ufs.length) return { erro: "Marque pelo menos um estado.", campo: "ufs" };
  const banco = await bancoDoUsuario();
  if (!id && (await banco.from("regionais").select("id").eq("id", idDoNome(nome)).maybeSingle()).data) {
    return { erro: "Já existe uma regional com esse nome.", campo: "nome" };
  }
  const { error } = await banco.rpc("salvar_regional", { p_id: id ?? idDoNome(nome), p_nome: nome, p_ufs: ufs });
  return concluir(error, "Regional salva.");
}

export async function salvarBase(id: string | null, _: Retorno, dados: FormData): Promise<Retorno> {
  await exigirAdministrador();
  const nome = campo(dados, "nome");
  const regionais = lista(dados, "regionais");
  const publico = campo(dados, "publico") === "externo" ? "externo" : "interno";
  if (!nome || !idDoNome(nome)) return { erro: "Dê um nome para a base.", campo: "nome" };
  if (!regionais.length) return { erro: "Marque pelo menos uma regional. Sem ela, a base não cota.", campo: "regionais" };
  const banco = await bancoDoUsuario();
  if (!id && (await banco.from("bases").select("id").eq("id", idDoNome(nome)).maybeSingle()).data) {
    return { erro: "Já existe uma base com esse nome.", campo: "nome" };
  }
  const { error } = await banco.rpc("salvar_base", {
    p_id: id ?? idDoNome(nome),
    p_nome: nome,
    p_publico: publico,
    p_regionais: regionais,
  });
  return concluir(error, "Base salva.");
}

// Serviços e adicionais

export async function salvarServico(id: string | null, _: Retorno, dados: FormData): Promise<Retorno> {
  await exigirAdministrador();
  const nome = campo(dados, "nome");
  if (!nome || !idDoNome(nome)) return { erro: "Dê um nome para o serviço.", campo: "nome" };
  const servico = {
    nome,
    tipo: campo(dados, "tipo") === "assistencia" ? "assistencia" : "beneficio",
    descricao: campo(dados, "descricao") || null,
  };
  const banco = await bancoDoUsuario();
  const { error } = id
    ? await banco.from("servicos").update(servico).eq("id", id)
    : await banco.from("servicos").insert({ id: idDoNome(nome), ...servico });
  return concluir(error, id ? "Serviço salvo." : "Serviço criado. Agora inclua nos planos.");
}

export async function salvarAdicional(id: string | null, _: Retorno, dados: FormData): Promise<Retorno> {
  await exigirAdministrador();
  const nome = campo(dados, "nome");
  const preco = centavos(dados, "preco_centavos");
  if (!nome || !idDoNome(nome)) return { erro: "Dê um nome para o adicional.", campo: "nome" };
  if (preco === null) return { erro: "Informe o preço. Use 0,00 se não tiver custo.", campo: "preco_centavos" };
  const banco = await bancoDoUsuario();
  if (!id && (await banco.from("adicionais").select("id").eq("id", idDoNome(nome)).maybeSingle()).data) {
    return { erro: "Já existe um adicional com esse nome.", campo: "nome" };
  }
  const { data, error } = await banco.rpc("salvar_adicional", {
    p_id: id ?? idDoNome(nome),
    p_nome: nome,
    p_preco_centavos: preco,
    p_conflita_com: lista(dados, "conflita_com").filter((outro) => outro !== id),
  });
  const ok = !id
    ? "Adicional criado. Agora ofereça nos planos."
    : data
      ? "Adicional salvo. O preço novo já vale nos planos que usavam o antigo."
      : "Adicional salvo.";
  return concluir(error, ok);
}

// Planos

export async function salvarPlano(id: string | null, _: Retorno, dados: FormData): Promise<Retorno> {
  await exigirAdministrador();
  const nome = campo(dados, "nome");
  const tipo_veiculo = campo(dados, "tipo_veiculo");
  if (!nome || !idDoNome(nome)) return { erro: "Dê um nome para o plano.", campo: "nome" };
  const plano = { nome, tipo_veiculo, descricao: campo(dados, "descricao") || null, ordem: Number(campo(dados, "ordem")) || 0 };
  const banco = await bancoDoUsuario();
  if (id) return concluir((await banco.from("planos").update(plano).eq("id", id)).error, "Plano salvo.");
  const { error } = await banco.from("planos").insert({ id: idDoNome(nome), ...plano });
  if (error) return concluir(error, "");
  revalidatePath("/", "layout");
  redirect(`/configuracao/planos/${idDoNome(nome)}`);
}

const Composicao = z.object({
  atende: z.boolean(),
  servicos: z.array(z.object({ id: z.string(), detalhe: z.string().nullable() })),
  adicionais: z.array(z.object({ id: z.string(), preco_centavos: z.number().int().nonnegative() })),
});

export async function salvarComposicao(
  plano: string,
  regional: string,
  recebida: z.input<typeof Composicao>,
): Promise<Retorno> {
  await exigirAdministrador();
  const lida = Composicao.safeParse(recebida);
  if (!lida.success) return { erro: "Confira os preços dos adicionais." };
  const banco = await bancoDoUsuario();
  const { error } = await banco.rpc("salvar_composicao", {
    p_plano: plano,
    p_regional: regional,
    p_atende: lida.data.atende,
    p_servicos: lida.data.servicos as Json,
    p_adicionais: lida.data.adicionais as Json,
  });
  return concluir(error, "Composição salva. Já vale para as próximas cotações.");
}

// Tabelas de preços

function lerVigencia(dados: FormData): { erro: string; campo: string } | { vigente_de: string; vigente_ate: string | null } {
  const vigente_de = campo(dados, "vigente_de");
  const vigente_ate = campo(dados, "vigente_ate") || null;
  if (!dataValida(vigente_de)) return { erro: "Informe o primeiro dia de vigência.", campo: "vigente_de" };
  if (vigente_ate && (!dataValida(vigente_ate) || vigente_ate < vigente_de)) {
    return { erro: "O fim da vigência não pode ser antes do começo.", campo: "vigente_ate" };
  }
  return { vigente_de, vigente_ate };
}

export async function criarTabela(_: Retorno, dados: FormData): Promise<Retorno> {
  await exigirAdministrador();
  const nome = campo(dados, "nome");
  const regional_id = campo(dados, "regional_id");
  const adesao = centavos(dados, "adesao_padrao_centavos");
  const vigencia = lerVigencia(dados);
  if (!nome) return { erro: "Dê um nome para a tabela.", campo: "nome" };
  if ("erro" in vigencia) return vigencia;
  if (adesao === null) return { erro: "Informe a adesão padrão.", campo: "adesao_padrao_centavos" };
  const id = `${regional_id}-${vigencia.vigente_de}`;
  const banco = await bancoDoUsuario();
  const { error } = await banco
    .from("tabelas")
    .insert({ id, nome, regional_id, ...vigencia, adesao_padrao_centavos: adesao, lista_id: campo(dados, "lista_id") });
  if (error?.code === "23505") return { erro: "Já existe uma tabela desta regional começando nesse dia. Escolha outra data.", campo: "vigente_de" };
  if (error) return concluir(error, "");
  revalidatePath("/", "layout");
  redirect(`/configuracao/tabelas/${id}`);
}

export async function salvarTabela(id: string, _: Retorno, dados: FormData): Promise<Retorno> {
  await exigirAdministrador();
  const nome = campo(dados, "nome");
  const adesao = centavos(dados, "adesao_padrao_centavos");
  const vigencia = lerVigencia(dados);
  if (!nome) return { erro: "Dê um nome para a tabela.", campo: "nome" };
  if ("erro" in vigencia) return vigencia;
  if (adesao === null) return { erro: "Informe a adesão padrão.", campo: "adesao_padrao_centavos" };
  const banco = await bancoDoUsuario();
  const { error } = await banco
    .from("tabelas")
    .update({ nome, ...vigencia, adesao_padrao_centavos: adesao, lista_id: campo(dados, "lista_id") })
    .eq("id", id);
  return concluir(error, "Tabela salva.");
}

export async function duplicarTabela(origem: string, regional: string, _: Retorno, dados: FormData): Promise<Retorno> {
  await exigirAdministrador();
  const nome = campo(dados, "nome");
  const vigente_de = campo(dados, "vigente_de");
  if (!nome) return { erro: "Dê um nome para a tabela nova.", campo: "nome" };
  if (!dataValida(vigente_de)) return { erro: "Informe quando a tabela nova começa a valer.", campo: "vigente_de" };
  const id = `${regional}-${vigente_de}`;
  const banco = await bancoDoUsuario();
  const { error } = await banco.rpc("duplicar_tabela", { p_origem: origem, p_id: id, p_nome: nome, p_vigente_de: vigente_de });
  if (error?.code === "23505") return { erro: "Já existe uma tabela desta regional começando nesse dia. Escolha outra data.", campo: "vigente_de" };
  if (error) return concluir(error, "");
  revalidatePath("/", "layout");
  redirect(`/configuracao/tabelas/${id}`);
}

const valor = z.number().int().nonnegative();
const Faixas = z.array(
  z
    .object({
      fipe_de_centavos: valor,
      fipe_ate_centavos: valor,
      adesao_centavos: valor.nullable(),
      participacao_centavos: valor.nullable(),
      participacao_bps: valor.max(10_000).nullable(),
      cobra_rastreador: z.boolean(),
      mensalidades: z.record(z.string(), valor),
    })
    .refine((f) => f.fipe_ate_centavos >= f.fipe_de_centavos)
    .refine((f) => (f.participacao_centavos === null) !== (f.participacao_bps === null)),
);

export async function salvarFaixas(
  tabela: string,
  categoria: string,
  recebidas: z.input<typeof Faixas>,
): Promise<Retorno> {
  await exigirAdministrador();
  const lidas = Faixas.safeParse(recebidas);
  if (!lidas.success) {
    const linha = lidas.error.issues[0].path[0];
    return { erro: `Confira a faixa ${typeof linha === "number" ? linha + 1 : ""}: falta um valor ou o fim é menor que o começo.` };
  }
  const banco = await bancoDoUsuario();
  const { error } = await banco.rpc("salvar_faixas", {
    p_tabela: tabela,
    p_categoria: categoria,
    p_faixas: lidas.data as Json,
  });
  return concluir(error, "Faixas salvas. Já valem para as próximas cotações.");
}

// Exclusão. O banco recusa o que está em uso.

const APAGAVEIS = {
  regionais: "Esta regional tem base, plano ou tabela. Tire dela antes de excluir.",
  bases: "Esta base tem usuário ou negociação e não pode ser excluída.",
  servicos: "Este serviço está em algum plano. Tire dele antes de excluir.",
  adicionais: "Este adicional está em algum plano. Tire dele antes de excluir.",
  planos: "Este plano tem mensalidade em alguma tabela. Tire de lá antes de excluir.",
  tabelas: "Esta tabela está em uso.",
} as const;

export async function excluir(tipo: keyof typeof APAGAVEIS, id: string): Promise<Retorno> {
  await exigirAdministrador();
  if (!Object.hasOwn(APAGAVEIS, tipo)) return { erro: "Cadastro desconhecido." };
  const banco = await bancoDoUsuario();
  const { error } = await banco.from(tipo).delete().eq("id", id);
  if (error) return concluir(error, "", APAGAVEIS[tipo]);
  revalidatePath("/", "layout");
  redirect(`/configuracao/${tipo}`);
}

// Usuários. Usa a chave do servidor, e só depois de conferir que quem pede é administrador.

const Usuario = z.object({
  nome: z.string().trim().min(1, "Preencha o nome."),
  whatsapp: z
    .string()
    .transform((v) => soDigitos(v).replace(/^55(?=\d{10,11}$)/, ""))
    .refine((v) => /^\d{10,11}$/.test(v), "Informe o WhatsApp com DDD. Ele aparece na proposta."),
  papel: z.enum(["administrador", "vendedor"], "Escolha o perfil."),
  base_id: z.string().min(1, "Escolha a base."),
});
const Senha = z.string().min(10, "A senha precisa de pelo menos 10 caracteres.");

export async function criarUsuario(_: Retorno, dados: FormData): Promise<Retorno> {
  await exigirAdministrador();
  const lido = Usuario.extend({ email: z.email("Confira o e-mail."), senha: Senha }).safeParse(Object.fromEntries(dados));
  if (!lido.success) return { erro: lido.error.issues[0].message, campo: String(lido.error.issues[0].path[0] ?? "") };
  const { senha, email, ...perfil } = lido.data;
  const servidor = bancoDoServidor();
  const { data, error } = await servidor.auth.admin.createUser({ email, password: senha, email_confirm: true });
  if (error) return error.code === "email_exists" ? { erro: "Já existe um acesso com esse e-mail.", campo: "email" } : { erro: "O acesso não foi criado. Tente de novo." };
  const gravado = await servidor.from("perfis").insert({ id: data.user.id, email, ...perfil });
  if (gravado.error) {
    // Sem perfil, o acesso não serve para nada. Desfaz para poder tentar de novo.
    await servidor.auth.admin.deleteUser(data.user.id);
    return { erro: "O acesso não foi criado. Tente de novo." };
  }
  return concluir(null, "Acesso criado. Passe o e-mail e a senha para a pessoa.");
}

export async function salvarUsuario(id: string, _: Retorno, dados: FormData): Promise<Retorno> {
  const eu = await exigirAdministrador();
  const lido = Usuario.safeParse(Object.fromEntries(dados));
  if (!lido.success) return { erro: lido.error.issues[0].message, campo: String(lido.error.issues[0].path[0] ?? "") };
  const ativo = dados.get("ativo") === "sim";
  if (id === eu.id && (!ativo || lido.data.papel !== "administrador")) {
    return { erro: "Você não pode tirar o seu próprio acesso de administrador. Peça a outro administrador." };
  }
  const senha = campo(dados, "senha");
  if (senha) {
    const nova = Senha.safeParse(senha);
    if (!nova.success) return { erro: nova.error.issues[0].message, campo: "senha" };
  }
  const servidor = bancoDoServidor();
  const { error } = await servidor.from("perfis").update({ ...lido.data, ativo }).eq("id", id);
  if (error) return concluir(error, "");
  if (senha) {
    const trocada = await servidor.auth.admin.updateUserById(id, { password: senha });
    if (trocada.error) return { erro: "Os dados foram salvos, mas a senha não mudou. Tente de novo." };
  }
  return concluir(null, senha ? "Usuário salvo, com a senha nova." : "Usuário salvo.");
}
