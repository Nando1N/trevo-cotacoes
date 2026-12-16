import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { beforeAll, describe, expect, it } from "vitest";
import { type CasoDeConferencia, comparar, resumir } from "@/motor/conferencia";
import { cotar } from "@/motor/cotar";
import { dadosDeExemplo } from "@/motor/exemplo";
import { normalizar } from "@/motor/veiculos";
import type { Database, Json } from "./tipos";

/** Roda contra o Supabase local já carregado: npm run test:banco */
type Banco = SupabaseClient<Database>;
const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const novo = (chave: string): Banco => createClient<Database>(url, chave, { auth: { persistSession: false } });
const publica = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!;

if (!/127\.0\.0\.1|localhost/.test(url)) throw new Error("Estes testes só rodam no banco local.");

const servidor = novo(process.env.SUPABASE_SECRET_KEY!);
const anonimo = novo(publica);
const vendedor = novo(publica);
const colega = novo(publica);
const admin = novo(publica);
let idVendedor: string;

const veiculo = {
  base_id: "ligados-internos",
  cliente_nome: "Cliente de teste",
  cliente_celular: "11999990000",
  tipo: "carro",
  marca: "Hyundai",
  modelo: "Creta",
  valor_fipe_centavos: 7_000_000,
  uf: "SP",
};

/** Completo, para a cotação de teste também abrir nas telas. */
const retrato = {
  cliente: { nome: "Cliente de teste", celular: "11999990000", email: "a@b.c" },
  veiculo: { tipo: "carro", marca: "Fiat", modelo: "Palio Fire", placa: null, ano_modelo: 2010, valor_fipe_centavos: 2_000_000, uf: "SP" },
  vendedor: { nome: "Vendedor de teste", whatsapp: "11900000000" },
  cotado_por: "Vendedor de teste",
  base: { id: veiculo.base_id, nome: "Base de teste" },
  data: "2026-12-14",
  resultado: cotar(
    { data: "2026-12-14", base: "duas", uf: "SP", tipo: "carro", marca: "Fiat", modelo: "Palio Fire", valor_fipe_centavos: 2_000_000 },
    dadosDeExemplo(),
  ),
} as unknown as Json;

async function entrar(banco: Banco, email: string, password: string) {
  const { data, error } = await banco.auth.signInWithPassword({ email, password });
  if (error) throw error;
  return data.user.id;
}

async function novaCotacao() {
  const n = await vendedor.from("negociacoes").insert({ ...veiculo, vendedor_id: idVendedor }).select("id").single();
  if (n.error) throw n.error;
  const c = await servidor.rpc("gravar_cotacao", {
    p_negociacao: n.data.id,
    p_autor: idVendedor,
    p_status: "ok",
    p_data: "2026-12-14",
    p_valida_ate: "2026-12-21",
    p_retrato: retrato,
  });
  if (c.error) throw c.error;
  return { negociacao: n.data.id, ...c.data[0] };
}

beforeAll(async () => {
  idVendedor = await entrar(vendedor, process.env.SEED_VENDEDOR_EMAIL!, process.env.SEED_VENDEDOR_SENHA!);
  await entrar(admin, process.env.SEED_ADMIN_EMAIL!, process.env.SEED_ADMIN_SENHA!);
  const email = `colega-${Date.now()}@trevo.example`;
  const { data, error } = await servidor.auth.admin.createUser({ email, password: "colega-123456", email_confirm: true });
  if (error) throw error;
  await servidor.from("perfis").insert({
    id: data.user.id,
    nome: "Colega",
    email,
    whatsapp: "11900000003",
    papel: "vendedor",
    base_id: "parceiros-a",
  });
  await entrar(colega, email, "colega-123456");
});

describe("sem login", () => {
  it.each(["tabelas", "faixas", "planos", "negociacoes", "cotacoes", "perfis"] as const)("não lê %s", async (t) => {
    const { data, error } = await anonimo.from(t).select("*").limit(1);
    expect(error ?? data).not.toEqual([expect.anything()]);
    expect(error?.code).toBe("42501");
  });
  it("não chama o motor", async () =>
    expect((await anonimo.rpc("dados_do_motor", { p_marca: "FIAT" })).error?.code).toBe("42501"));
  // A recusa tem de vir da função, e não só da tabela: uma função que roda como dono passa por cima do RLS.
  const algum = "00000000-0000-0000-0000-000000000000";
  it.each([
    ["dados_do_motor", { p_marca: "FIAT" }],
    ["gravar_cotacao", { p_negociacao: algum, p_autor: algum, p_status: "ok", p_data: "2026-12-14", p_valida_ate: "2026-12-21", p_retrato: {} }],
    ["marcar_proposta_enviada", { p_cotacao: algum }],
    ["salvar_regional", { p_id: "x", p_nome: "x", p_ufs: [] }],
    ["salvar_base", { p_id: "x", p_nome: "x", p_publico: "interno", p_regionais: [] }],
    ["salvar_composicao", { p_plano: "x", p_regional: "x", p_atende: false, p_servicos: [], p_adicionais: [] }],
    ["salvar_faixas", { p_tabela: "x", p_categoria: "x", p_faixas: [] }],
    ["duplicar_tabela", { p_origem: "x", p_id: "y", p_nome: "y", p_vigente_de: "2030-01-01" }],
    ["salvar_adicional", { p_id: "x", p_nome: "x", p_preco_centavos: 0, p_conflita_com: [] }],
  ])("não executa %s", async (funcao, args) => {
    const { error } = await anonimo.rpc(funcao as never, args as never);
    expect(error?.code).toBe("42501");
    expect(error?.message).toMatch(/function/);
  });
});

describe("vendedor", () => {
  it("lê as tabelas, mas não muda preço", async () => {
    expect((await vendedor.from("tabelas").select("id")).data?.length).toBeGreaterThanOrEqual(6);
    const { data } = await vendedor.from("adicionais").update({ preco_centavos: 1 }).eq("id", "vidros_75").select();
    expect(data).toEqual([]);
    expect((await vendedor.from("servicos").insert({ id: "x", nome: "x" })).error?.code).toBe("42501");
  });
  it("não muda o próprio papel", async () =>
    expect((await vendedor.from("perfis").update({ papel: "administrador" }).eq("id", idVendedor)).error?.code).toBe("42501"));
  it("não abre negociação em nome de outro nem por outra base", async () => {
    const { data } = await admin.from("perfis").select("id").eq("papel", "administrador").limit(1).single();
    expect((await vendedor.from("negociacoes").insert({ ...veiculo, vendedor_id: data!.id })).error?.code).toBe("42501");
    expect(
      (await vendedor.from("negociacoes").insert({ ...veiculo, base_id: "parceiros-a", vendedor_id: idVendedor })).error?.code,
    ).toBe("42501");
  });
  it("não grava cotação por conta própria", async () => {
    const c = await novaCotacao();
    const fraude = { negociacao_id: c.negociacao, status: "ok", criada_por: idVendedor, data_da_cotacao: "2026-12-14", retrato: {} };
    expect((await vendedor.from("cotacoes").insert(fraude)).error?.code).toBe("42501");
    // Nem pela função que o servidor usa depois de calcular.
    const pelaFuncao = await vendedor.rpc("gravar_cotacao", {
      p_negociacao: c.negociacao,
      p_autor: idVendedor,
      p_status: "ok",
      p_data: "2026-12-14",
      p_valida_ate: "2026-12-21",
      p_retrato: retrato,
    });
    expect(pelaFuncao.error?.code).toBe("42501");
  });
  it("não vê nem mexe na negociação do colega", async () => {
    const c = await novaCotacao();
    expect((await colega.from("negociacoes").select("id").eq("id", c.negociacao)).data).toEqual([]);
    expect((await colega.from("cotacoes").select("id").eq("id", c.id)).data).toEqual([]);
    expect((await colega.from("negociacoes").update({ etapa: "venda" }).eq("id", c.negociacao).select()).data).toEqual([]);
    expect((await colega.rpc("marcar_proposta_enviada", { p_cotacao: c.id })).error).not.toBeNull();
    expect((await admin.from("cotacoes").select("id").eq("id", c.id)).data).toHaveLength(1);
  });
});

describe("retrato e proposta", () => {
  it("nem a chave de serviço altera ou apaga", async () => {
    const c = await novaCotacao();
    expect((await servidor.from("cotacoes").update({ retrato: {} }).eq("id", c.id)).error?.message).toMatch(/não pode/);
    expect((await servidor.from("cotacoes").delete().eq("id", c.id)).error?.message).toMatch(/não pode/);
  });
  it("cotações ao mesmo tempo ganham números diferentes", async () => {
    const numeros = (await Promise.all([1, 2, 3, 4, 5].map(novaCotacao))).map((c) => c.numero);
    expect(new Set(numeros).size).toBe(5);
  });
  it("o mesmo pedido repetido na hora, até ao mesmo tempo, grava uma cotação só", async () => {
    const { negociacao, numero } = await novaCotacao();
    const pedido = {
      p_negociacao: negociacao,
      p_autor: idVendedor,
      p_status: "ok",
      p_data: "2026-12-14",
      p_valida_ate: "2026-12-21",
      p_retrato: retrato,
    };
    const repetidos = await Promise.all([1, 2, 3].map(() => servidor.rpc("gravar_cotacao", pedido)));
    expect(repetidos.map((r) => r.data?.[0].numero)).toEqual([numero, numero, numero]);
    const outro = await servidor.rpc("gravar_cotacao", { ...pedido, p_data: "2026-12-15", p_valida_ate: "2026-12-22" });
    expect(outro.data?.[0].numero).not.toBe(numero);
    const { count } = await vendedor.from("cotacoes").select("*", { count: "exact", head: true }).eq("negociacao_id", negociacao);
    expect(count).toBe(2);
  });
  it("o link abre sem login e não entrega o contato do cliente", async () => {
    const c = await novaCotacao();
    const { data } = await anonimo.rpc("ver_proposta", { p_token: c.token });
    expect(data).toMatchObject({ numero: c.numero, retrato: { cliente: { nome: "Cliente de teste" } } });
    expect(JSON.stringify(data)).not.toMatch(/11999990000|a@b\.c/);
    expect((await anonimo.rpc("ver_proposta", { p_token: "chute" })).data).toBeNull();
  });
  it("envio e abertura andam o funil e contam acessos", async () => {
    const c = await novaCotacao();
    await vendedor.rpc("marcar_proposta_enviada", { p_cotacao: c.id });
    await anonimo.rpc("registrar_acesso", { p_token: c.token });
    await anonimo.rpc("registrar_acesso", { p_token: c.token });
    expect((await vendedor.from("negociacoes").select("etapa").eq("id", c.negociacao).single()).data?.etapa).toBe("em_negociacao");
    expect((await vendedor.from("proposta_situacao").select("acessos").eq("cotacao_id", c.id).single()).data?.acessos).toBe(2);
  });
});

it("os 10 casos batem com os dados que saem do banco", async () => {
  const { data } = await admin.from("casos_de_conferencia").select("*").order("id");
  expect(data).toHaveLength(10);
  for (const caso of data as unknown as CasoDeConferencia[]) {
    const { data: dados, error } = await vendedor.rpc("dados_do_motor", { p_marca: normalizar(caso.entrada.marca) });
    expect(error).toBeNull();
    expect(comparar(caso.esperado, resumir(cotar(caso.entrada, dados as never))), caso.id).toEqual([]);
  }
});

it("faixas que se encostam são recusadas pelo banco", async () => {
  const f = { participacao_centavos: 1, mensalidades: {} };
  const { error } = await admin.rpc("salvar_faixas", {
    p_tabela: "sul-2026-09-30",
    p_categoria: "van",
    p_faixas: [
      { ...f, fipe_de_centavos: 0, fipe_ate_centavos: 100 },
      { ...f, fipe_de_centavos: 100, fipe_ate_centavos: 200 },
    ],
  });
  expect(error?.code).toBe("23P01");
});
