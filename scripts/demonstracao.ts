/**
 * Enche o funil com clientes inventados, para o sistema não abrir vazio numa demonstração.
 * Os preços saem do motor e das tabelas carregadas, como numa venda de verdade.
 * Só roda com o banco sem negociação nenhuma.
 */
import { createClient } from "@supabase/supabase-js";
import type { Database, Json, Tables } from "../src/banco/tipos";
import { montarRetrato } from "../src/cotacao/retrato";
import { cotar } from "../src/motor/cotar";
import { hojeNoBrasil, somarDias } from "../src/motor/datas";
import type { DadosDoMotor, TipoVeiculo } from "../src/motor/tipos";
import { normalizar } from "../src/motor/veiculos";

const banco = createClient<Database>(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!, {
  auth: { persistSession: false },
});
const hoje = hojeNoBrasil();
/** Um horário de expediente, tantos dias atrás. Hoje, vale agora. */
const ha = (dias: number, hora: string) =>
  dias ? new Date(`${somarDias(hoje, -dias)}T${hora}:00-03:00`).toISOString() : new Date().toISOString();

type Cliente = {
  nome: string;
  admin?: true;
  veiculo: [TipoVeiculo, string, string, number, number];
  uf: string;
  etapa: string;
  motivo?: string;
  /** Dias atrás em que cotou, enviou e o cliente abriu. */
  cotou?: number;
  enviou?: number;
  abriu?: number;
  plano?: string;
  cupom?: number;
};

const CLIENTES: Cliente[] = [
  { nome: "Camila Duarte", veiculo: ["carro", "Chevrolet", "Onix Hatch LT 1.0 8V Flex 5p Mec.", 2019, 5_489_000], uf: "SP", etapa: "novo_lead" },
  { nome: "Otávio Brandão", admin: true, veiculo: ["moto", "Honda", "CB 500F", 2022, 3_450_000], uf: "SP", etapa: "novo_lead" },
  { nome: "Sílvia Moura", veiculo: ["carro", "Hyundai", "Creta Attitude 1.6 16V Flex Aut.", 2018, 7_527_500], uf: "SP", etapa: "cotacao", cotou: 0, plano: "principal" },
  { nome: "Danilo Freitas", veiculo: ["carro", "BYD", "Dolphin Mini GS (Elétrico)", 2025, 11_597_500], uf: "SP", etapa: "cotacao", cotou: 1 },
  { nome: "Renata Vasques", veiculo: ["carro", "Toyota", "ETIOS XLS Sedan 1.5 Flex 16V 4p Mec.", 2017, 4_298_500], uf: "MG", etapa: "em_negociacao", cotou: 1, enviou: 1, abriu: 0, plano: "principal", cupom: 5 },
  { nome: "Marcos Aurélio Pinto", veiculo: ["carro", "Ford", "Ranger XL 2.3 16v 137cv 4x2 CD Repower.", 2011, 4_998_500], uf: "RJ", etapa: "em_negociacao", cotou: 6, enviou: 6, abriu: 5, plano: "principal" },
  { nome: "Priscila Antunes", veiculo: ["carro", "Renault", "Clio Authentique Hi-Flex 1.0 16V 5p", 2010, 1_890_000], uf: "SP", etapa: "em_negociacao", cotou: 3, enviou: 3 },
  { nome: "Gustavo Linhares", admin: true, veiculo: ["carro", "Jeep", "COMPASS SPORT T270 1.3 TB 4x2 Flex Aut.", 2022, 9_938_800], uf: "ES", etapa: "em_negociacao", cotou: 9, enviou: 9, abriu: 8, plano: "principal" },
  { nome: "Beatriz Sampaio", veiculo: ["moto", "Honda", "CB 500F", 2021, 2_946_500], uf: "SP", etapa: "venda", cotou: 4, enviou: 4, abriu: 4, plano: "motocicleta" },
  { nome: "Luiz Fernando Rocha", veiculo: ["carro", "Hyundai", "Creta Attitude 1.6 16V Flex Aut.", 2020, 8_215_000], uf: "MG", etapa: "venda", cotou: 7, enviou: 7, abriu: 6, plano: "principal", cupom: 10 },
  { nome: "Tânia Meireles", veiculo: ["carro", "Renault", "Clio Authentique Hi-Flex 1.0 16V 5p", 2009, 1_500_000], uf: "RJ", etapa: "perdida", motivo: "Fechou com outra empresa", cotou: 10, enviou: 10, abriu: 10, plano: "essencial" },
];

async function pronto<T>(nome: string, consulta: PromiseLike<{ data: T; error: { message: string } | null }>) {
  const { data, error } = await consulta;
  if (error) throw new Error(`${nome}: ${error.message}`);
  return data!;
}

async function vender(c: Cliente, i: number, perfis: Tables<"perfis">[]) {
  const vendedor = perfis.find((p) => p.papel === (c.admin ? "administrador" : "vendedor"))!;
  const [tipo, marca, modelo, ano_modelo, valor_fipe_centavos] = c.veiculo;
  const inicio = c.cotou ?? 0;
  const n = await pronto(
    "negociacao",
    banco
      .from("negociacoes")
      .insert({
        vendedor_id: vendedor.id, base_id: vendedor.base_id, cliente_nome: c.nome,
        // Número de mentira, fácil de reconhecer como tal.
        cliente_celular: `119000001${String(i).padStart(2, "0")}`,
        tipo, marca, modelo, ano_modelo, valor_fipe_centavos, uf: c.uf, criada_em: ha(inicio, "09:10"),
      })
      .select("*, perfis!negociacoes_vendedor_id_fkey(nome, whatsapp), bases(nome)")
      .single(),
  );
  const eventos: { evento: string; detalhe?: string; em: string }[] = [{ evento: "criada", em: ha(inicio, "09:10") }];
  if (c.cotou !== undefined) {
    const data = somarDias(hoje, -c.cotou);
    const dados = await pronto("tabelas", banco.rpc("dados_do_motor", { p_marca: normalizar(marca) }));
    const resultado = cotar(
      { data, base: n.base_id, uf: c.uf, tipo, marca, modelo, ano_modelo, valor_fipe_centavos, plano: c.plano, cupom_pct: c.cupom },
      dados as unknown as DadosDoMotor,
    );
    if (resultado.status === "erro") throw new Error(`${c.nome}: ${resultado.mensagem}`);
    const cotacao = await pronto(
      "cotacao",
      banco
        .from("cotacoes")
        .insert({
          negociacao_id: n.id, criada_por: vendedor.id, status: resultado.status, data_da_cotacao: data,
          valida_ate: resultado.status === "ok" ? resultado.valida_ate : null, criada_em: ha(c.cotou, "09:20"),
          retrato: montarRetrato(n, vendedor.nome, data, resultado) as unknown as NonNullable<Json>,
        })
        .select("id, numero")
        .single(),
    );
    const enviada_em = c.enviou === undefined ? null : ha(c.enviou, "09:30");
    const abertura = c.abriu === undefined ? null : ha(c.abriu, "19:40");
    await pronto(
      "situacao",
      banco.from("proposta_situacao").insert({
        cotacao_id: cotacao.id, enviada_em, primeiro_acesso_em: abertura, ultimo_acesso_em: abertura, acessos: abertura ? 2 : 0,
      }),
    );
    eventos.push({ evento: "cotacao", detalhe: String(cotacao.numero).padStart(6, "0"), em: ha(c.cotou, "09:20") });
    if (enviada_em) eventos.push({ evento: "enviada", em: enviada_em });
    if (abertura) eventos.push({ evento: "aberta", em: abertura });
    console.log(`${c.nome}: ${resultado.status === "ok" ? resultado.planos.map((p) => p.nome).join(" e ") : resultado.mensagem}`);
  }
  if (c.etapa === "venda" || c.etapa === "perdida") {
    eventos.push({ evento: `etapa:${c.etapa}`, detalhe: c.motivo, em: ha(Math.max(0, (c.abriu ?? 0) - 1), "10:15") });
  }
  await pronto("etapa", banco.from("negociacoes").update({ etapa: c.etapa, motivo_perda: c.motivo ?? null }).eq("id", n.id));
  // O gatilho anota tudo com a hora de agora. Na demonstração, vale a linha do tempo inventada.
  await pronto("historico", banco.from("negociacao_historico").delete().eq("negociacao_id", n.id));
  await pronto(
    "historico",
    banco.from("negociacao_historico").insert(eventos.map((e) => ({ detalhe: null, ...e, negociacao_id: n.id, autor_id: vendedor.id }))),
  );
}

async function principal() {
  const { count } = await banco.from("negociacoes").select("id", { count: "exact", head: true });
  if (count !== 0) throw new Error(`O banco já tem ${count} negociações. A demonstração só entra num banco vazio.`);
  const perfis = await pronto("perfis", banco.from("perfis").select("*"));
  // Da mais antiga para a mais nova, para o número da cotação acompanhar a data.
  const emOrdem = [...CLIENTES].sort((a, b) => (b.cotou ?? 0) - (a.cotou ?? 0));
  for (const [i, c] of emOrdem.entries()) await vender(c, i, perfis);
}

principal().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
