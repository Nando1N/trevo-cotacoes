/**
 * Leva o dados.json para o banco e cria os acessos de teste.
 * Pode rodar de novo: volta a configuração ao arquivo e não toca em negociação nem cotação.
 */
import { readFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";
import type { CasoDeConferencia } from "../src/motor/conferencia";
import type { DadosDoMotor, TipoVeiculo } from "../src/motor/tipos";
import { normalizar } from "../src/motor/veiculos";

type Arquivo = Omit<DadosDoMotor, "bases" | "servicos" | "planos"> & {
  bases: (DadosDoMotor["bases"][number] & { publico: string })[];
  servicos: (DadosDoMotor["servicos"][number] & { tipo: string; descricao?: string })[];
  planos: (DadosDoMotor["planos"][number] & { tipo_veiculo: TipoVeiculo })[];
  casos_de_conferencia: { casos: CasoDeConferencia[] };
};

const env = (nome: string) => {
  const valor = process.env[nome];
  if (!valor) throw new Error(`Falta ${nome} no .env.local`);
  return valor;
};

const dados: Arquivo = JSON.parse(readFileSync("dados/dados.json", "utf8"));
const banco = createClient(env("NEXT_PUBLIC_SUPABASE_URL"), env("SUPABASE_SECRET_KEY"), {
  auth: { persistSession: false },
});

async function gravar(tabela: string, linhas: Record<string, unknown>[], chave: string) {
  for (let i = 0; i < linhas.length; i += 200) {
    const { error } = await banco.from(tabela).upsert(linhas.slice(i, i + 200), { onConflict: chave });
    if (error) throw new Error(`${tabela}: ${error.message}`);
  }
}

async function chamar(funcao: string, args: Record<string, unknown>) {
  const { error } = await banco.rpc(funcao, args);
  if (error) throw new Error(`${funcao}: ${error.message}`);
}

async function configuracao() {
  for (const r of dados.regionais) await chamar("salvar_regional", { p_id: r.id, p_nome: r.nome, p_ufs: r.ufs });
  for (const b of dados.bases) {
    await chamar("salvar_base", { p_id: b.id, p_nome: b.nome, p_publico: b.publico, p_regionais: b.regionais });
  }
  await gravar("categorias", dados.categorias, "id");
  await gravar(
    "servicos",
    dados.servicos.map((s) => ({ ...s, descricao: s.descricao ?? null })),
    "id",
  );
  await gravar("adicionais", dados.adicionais, "id");
  await gravar(
    "planos",
    dados.planos.map(({ id, nome, descricao, tipo_veiculo, ordem }) => ({ id, nome, descricao, tipo_veiculo, ordem })),
    "id",
  );
  for (const p of dados.planos) {
    for (const r of dados.regionais) {
      const c = p.composicao[r.id];
      await chamar("salvar_composicao", {
        p_plano: p.id,
        p_regional: r.id,
        p_atende: p.regionais.includes(r.id),
        p_servicos: (c?.servicos ?? []).map((s) => ({ id: s.servico, detalhe: s.detalhe ?? null })),
        p_adicionais: (c?.adicionais ?? []).map((a) => ({ id: a.adicional, preco_centavos: a.preco_centavos })),
      });
    }
  }

  const listas = Object.entries(dados.listas_de_veiculos);
  await gravar("listas_de_veiculos", listas.map(([id]) => ({ id })), "id");
  await gravar(
    "veiculo_marcas",
    listas.flatMap(([lista_id, categorias]) =>
      Object.entries(categorias).flatMap(([categoria_id, marcas]) =>
        marcas.map((m) => ({ ...m, lista_id, categoria_id, marca_normalizada: normalizar(m.marca) })),
      ),
    ),
    "lista_id,categoria_id,marca_normalizada",
  );

  for (const t of dados.tabelas) {
    await gravar(
      "tabelas",
      [
        {
          id: t.id,
          nome: t.nome,
          regional_id: t.regional,
          vigente_de: t.vigente_de,
          vigente_ate: t.vigente_ate,
          adesao_padrao_centavos: t.adesao_padrao_centavos,
          lista_id: t.lista_de_veiculos,
        },
      ],
      "id",
    );
    for (const c of dados.categorias) {
      await chamar("salvar_faixas", {
        p_tabela: t.id,
        p_categoria: c.id,
        p_faixas: t.faixas
          .filter((f) => f.categoria === c.id)
          .map((f) => ({
            fipe_de_centavos: f.fipe_de_centavos,
            fipe_ate_centavos: f.fipe_ate_centavos,
            adesao_centavos: f.adesao_centavos,
            participacao_centavos: f.participacao.tipo === "fixa" ? f.participacao.centavos : null,
            participacao_bps: f.participacao.tipo === "percentual" ? f.participacao.bps : null,
            cobra_rastreador: f.cobra_rastreador,
            mensalidades: f.mensalidades,
          })),
      });
    }
  }
  await gravar(
    "casos_de_conferencia",
    dados.casos_de_conferencia.casos.map(({ id, titulo, regras, entrada, esperado }) => ({
      id,
      titulo,
      regras,
      entrada,
      esperado,
    })),
    "id",
  );
}

async function acesso(prefixo: "ADMIN" | "VENDEDOR", perfil: Record<string, string>) {
  const email = env(`SEED_${prefixo}_EMAIL`);
  const password = env(`SEED_${prefixo}_SENHA`);
  const { data, error } = await banco.auth.admin.listUsers({ perPage: 1000 });
  if (error) throw error;
  let id = data.users.find((u) => u.email === email)?.id;
  if (id) {
    const r = await banco.auth.admin.updateUserById(id, { password });
    if (r.error) throw r.error;
  } else {
    const r = await banco.auth.admin.createUser({ email, password, email_confirm: true });
    if (r.error) throw r.error;
    id = r.data.user.id;
  }
  await gravar("perfis", [{ id, email, ...perfil }], "id");
}

async function conferir() {
  const faixas = dados.tabelas.flatMap((t) => t.faixas);
  const esperado: Record<string, number> = {
    regionais: dados.regionais.length,
    bases: dados.bases.length,
    categorias: dados.categorias.length,
    servicos: dados.servicos.length,
    adicionais: dados.adicionais.length,
    planos: dados.planos.length,
    tabelas: dados.tabelas.length,
    faixas: faixas.length,
    faixa_mensalidades: faixas.reduce((n, f) => n + Object.keys(f.mensalidades).length, 0),
    veiculo_marcas: Object.values(dados.listas_de_veiculos)
      .flatMap((l) => Object.values(l))
      .reduce((n, m) => n + m.length, 0),
  };
  let falhou = false;
  for (const [tabela, n] of Object.entries(esperado)) {
    const { count, error } = await banco.from(tabela).select("*", { count: "exact", head: true });
    if (error) throw new Error(`${tabela}: ${error.message}`);
    // A mais é aceitável: o administrador pode ter cadastrado coisa nova.
    const certo = (count ?? 0) >= n;
    falhou ||= !certo;
    console.log(`${certo ? "ok " : "ERRO"} ${tabela}: ${count} no banco, ${n} no arquivo`);
  }
  if (falhou) throw new Error("A carga ficou incompleta.");
}

async function principal() {
  await configuracao();
  await acesso("ADMIN", {
    nome: "Helena Prado",
    whatsapp: "11900000001",
    papel: "administrador",
    base_id: "ligados-internos",
  });
  await acesso("VENDEDOR", {
    nome: "Rafael Nogueira",
    whatsapp: "11900000002",
    papel: "vendedor",
    base_id: "ligados-internos",
  });
  await conferir();
}

principal().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
