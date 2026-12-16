import { describe, expect, it } from "vitest";
import { cotar } from "./cotar";
import { dataValida, hojeNoBrasil, somarDias } from "./datas";
import { aplicarCupom, percentualEmBps } from "./dinheiro";
import { dadosDeExemplo, entradaDeExemplo } from "./exemplo";
import type { DadosDoMotor, EntradaDaCotacao } from "./tipos";
import { normalizar } from "./veiculos";

const rodar = (muda: Partial<EntradaDaCotacao> = {}, ajusta?: (d: DadosDoMotor) => void) => {
  const dados = dadosDeExemplo();
  ajusta?.(dados);
  return cotar({ ...entradaDeExemplo, ...muda }, dados);
};
const ok = (...args: Parameters<typeof rodar>) => {
  const r = rodar(...args);
  if (r.status !== "ok") throw new Error(`esperava ok, veio ${JSON.stringify(r)}`);
  return r;
};
const plano = (r: ReturnType<typeof ok>, id: string) => r.planos.find((p) => p.id === id)!;

describe("R1 a R3: regional", () => {
  it.each(["PR", "pr", " Pr "])("o estado %j cai no Sul", (uf) => expect(ok({ uf }).regional.id).toBe("sul"));
  it("estado que ninguém atende", () =>
    expect(rodar({ uf: "XX" })).toMatchObject({ status: "erro", codigo: "uf_sem_regional" }));
  it.each([undefined, null, "", "  "])("sem estado (%j), base de uma regional só cota nela", (uf) =>
    expect(ok({ uf, base: "so_sul" }).regional.id).toBe("sul"));
  it("sem estado, base de duas regionais pede o estado", () =>
    expect(rodar({ uf: null })).toMatchObject({ codigo: "uf_obrigatoria" }));
  it("o estado manda, mesmo em base de uma regional só", () =>
    expect(rodar({ uf: "SP", base: "so_sul" })).toMatchObject({ codigo: "regional_fora_da_base" }));
  it("base que não existe é dita antes de pedir o estado", () =>
    expect(rodar({ uf: null, base: "nenhuma" })).toMatchObject({ codigo: "base_inexistente" }));
});

describe("R4 e R6: tabela vigente e a lista dela", () => {
  const uno = { modelo: "Uno Mille" };
  it("o último dia da tabela antiga ainda é dela", () =>
    expect(ok({ ...uno, data: "2026-06-30" }).tabela.id).toBe("sul-antiga"));
  it("o primeiro dia da nova já é dela, com a lista dela", () =>
    expect(rodar({ ...uno, data: "2026-07-01" })).toMatchObject({
      status: "fora_da_tabela",
      motivo: "nao_coberto",
      tabela: { id: "sul-atual" },
    }));
  it("com duas servindo, vale a que começou por último", () =>
    expect(ok({}, (d) => void (d.tabelas[0].vigente_ate = null)).tabela.id).toBe("sul-atual"));
  it("antes de todas", () =>
    expect(rodar({ data: "2025-12-31" })).toMatchObject({ codigo: "sem_tabela_vigente" }));
  it("regional sem tabela", () =>
    expect(rodar({ uf: "PA", base: "norte" })).toMatchObject({ codigo: "sem_tabela_vigente" }));
});

describe("R5 a R8: categoria do veículo", () => {
  it.each([
    ["VW - VolksWagen", "VWVOLKSWAGEN"],
    ["Toro Freedom 2.0 16V", "TOROFREEDOM2016V"],
    ["CITROËN", "CITROEN"],
    ["São/João (ç)", "SAOJOAOC"],
  ])("normaliza %s", (texto, esperado) => expect(normalizar(texto)).toBe(esperado));
  it("acento na marca não atrapalha", () =>
    expect(ok({ marca: "citroen", modelo: "C3 Picasso" }).categoria.id).toBe("carro"));
  it("versão exata vence a família de outra categoria", () =>
    expect(ok({ modelo: "Strada Exata 1.4" }).categoria.id).toBe("carro"));
  it("a família mais longa vence, mesmo em outra categoria", () =>
    expect(ok({ modelo: "Palio Weekend 1.6" }).categoria.id).toBe("caminhonete_especial"));
  it("empate de família sai pelo menor desempate", () =>
    expect(ok({ modelo: "Toro Freedom" }).categoria.id).toBe("caminhonete_especial"));
  it("empate de versão exata também", () =>
    expect(
      ok({ modelo: "Strada Exata 1.4" }, (d) =>
        d.listas_de_veiculos.atual.caminhonete_especial[0].versoes.push("STRADA EXATA 1.4"),
      ).categoria.id,
    ).toBe("caminhonete_especial"));
  it("família é começo do nome, não pedaço do meio", () =>
    expect(rodar({ modelo: "Novo Palio" })).toMatchObject({ motivo: "nao_coberto", categoria: null }));
  it("modelo de outra marca não serve", () =>
    expect(rodar({ marca: "Citroën" })).toMatchObject({ motivo: "nao_coberto" }));
  it("moto não é procurada entre os carros", () =>
    expect(rodar({ tipo: "moto" })).toMatchObject({ motivo: "nao_coberto" }));
  it("caminhão nem consulta a lista", () =>
    expect(rodar({ tipo: "caminhao", marca: "Scania", modelo: "R450" })).toMatchObject({
      motivo: "sem_faixa",
      categoria: { id: "caminhao" },
    }));
});

describe("R9: ano mínimo", () => {
  it("um ano antes fica de fora e diz desde quando cobre", () =>
    expect(rodar({ ano_modelo: 1994 })).toMatchObject({ motivo: "ano_nao_coberto", cobre_desde: 1995 }));
  it.each([1995, 1996, null, undefined])("ano %j passa", (ano_modelo) =>
    expect(ok({ ano_modelo }).categoria.id).toBe("carro"));
});

describe("R10 e R11: faixa e teto", () => {
  it.each([
    [0, 0],
    [5_000_000, 0],
    [5_000_001, 5_000_001],
    [10_000_000, 5_000_001],
  ])("FIPE de %i centavos cai na faixa que começa em %i", (valor_fipe_centavos, de) =>
    expect(ok({ valor_fipe_centavos }).faixa.de_centavos).toBe(de));
  it("um centavo acima do teto já não cota", () =>
    expect(rodar({ valor_fipe_centavos: 10_000_001 })).toMatchObject({
      motivo: "acima_do_teto",
      teto_centavos: 10_000_000,
    }));
  it("o teto é da categoria, não da tabela", () =>
    expect(rodar({ modelo: "Strada", valor_fipe_centavos: 5_000_001 })).toMatchObject({
      motivo: "acima_do_teto",
      teto_centavos: 5_000_000,
    }));
  it("categoria sem faixa", () =>
    expect(rodar({ modelo: "Ducato" })).toMatchObject({ motivo: "sem_faixa", categoria: { id: "van" } }));
  it("buraco entre faixas não vira preço", () =>
    expect(
      rodar({ valor_fipe_centavos: 5_000_001 }, (d) => void (d.tabelas[1].faixas[1].fipe_de_centavos = 6_000_000)),
    ).toMatchObject({ motivo: "sem_faixa" }));
});

describe("R12 e R13: planos", () => {
  it("saem pela ordem do plano", () => expect(ok().planos.map((p) => p.id)).toEqual(["basico", "completo"]));
  it("ter preço não basta, o plano precisa atender a regional", () =>
    expect(ok({ uf: "SP" }).planos.map((p) => p.id)).toEqual(["completo"]));
  it("faixa sem plano é erro", () =>
    expect(rodar({ modelo: "500 Cult" })).toMatchObject({ codigo: "sem_plano_na_faixa" }));
  it("plano escolhido que não apareceu é erro", () =>
    expect(rodar({ uf: "SP", plano: "basico" })).toMatchObject({ codigo: "plano_indisponivel" }));
  it("fora da tabela vem antes de reclamar do plano", () =>
    expect(rodar({ modelo: "Nada", plano: "nenhum" })).toMatchObject({ motivo: "nao_coberto" }));
});

describe("R14 a R17: adesão, participação e arredondamento", () => {
  const alta = { valor_fipe_centavos: 7_782_900 };
  it("adesão vazia na faixa usa a da tabela", () => expect(ok().adesao_original_centavos).toBe(20_000));
  it("adesão zero na faixa é zero, não vazia", () => expect(ok(alta).adesao_original_centavos).toBe(0));
  it("participação fixa", () =>
    expect(ok().participacao).toEqual({ tipo: "fixa", bps: null, valor_centavos: 150_000 }));
  it("participação percentual sai do valor FIPE", () =>
    expect(ok(alta).participacao).toEqual({ tipo: "percentual", bps: 700, valor_centavos: 544_803 }));
  it("rastreador só informa", () => {
    expect(ok(alta).cobra_rastreador).toBe(true);
    expect(ok().cobra_rastreador).toBe(false);
  });
  it("meio centavo sobe", () => {
    expect(percentualEmBps(2_580_150, 700)).toBe(180_611);
    expect(percentualEmBps(50, 100)).toBe(1);
    expect(percentualEmBps(49, 100)).toBe(0);
    expect(aplicarCupom(26_467, 10)).toBe(23_820);
    expect(aplicarCupom(10_010, 15)).toBe(8_509);
  });
});

describe("R18 a R21: serviços e adicionais", () => {
  it("serviços na ordem da composição, com o detalhe", () =>
    expect(plano(ok(), "basico").servicos).toEqual(["Guincho — 200km", "Colisão"]));
  it("o preço do adicional é o da composição, não o do cadastro", () => {
    const r = ok({ adicionais: { basico: ["vidros"], completo: ["vidros"] } });
    expect(plano(r, "basico").adicionais_centavos).toBe(6_000);
    expect(plano(r, "completo").adicionais_centavos).toBe(7_000);
  });
  it("soma na final, sem mexer na original nem na adesão, e só no plano marcado", () => {
    const r = ok({ adicionais: { basico: ["vidros", "reserva_15"] } });
    expect(plano(r, "basico")).toMatchObject({
      mensalidade_original_centavos: 10_000,
      mensalidade_final_centavos: 21_000,
      adesao_final_centavos: 20_000,
    });
    expect(plano(r, "completo").mensalidade_final_centavos).toBe(20_000);
  });
  it("repetido conta uma vez, e o que não é oferecido é ignorado", () =>
    expect(plano(ok({ adicionais: { basico: ["vidros", "vidros", "app", "nada"] } }), "basico")).toMatchObject({
      adicionais_centavos: 6_000,
    }));
  it.each([[["reserva_15", "reserva_30"]], [["reserva_30", "reserva_15"]]])(
    "conflito vale nos dois sentidos (%j)",
    (basico) => expect(rodar({ adicionais: { basico } })).toMatchObject({ codigo: "adicionais_conflitantes" }),
  );
  it("adicional ignorado não gera conflito", () =>
    expect(plano(ok({ adicionais: { completo: ["reserva_15", "reserva_30"] } }), "completo").adicionais_centavos).toBe(0));
});

describe("R22 a R24: cupom e adesão combinada", () => {
  it("desconta de todos os planos, já com os adicionais", () => {
    const r = ok({ cupom_pct: 10, adicionais: { basico: ["vidros"] } });
    expect(plano(r, "basico")).toMatchObject({ mensalidade_final_centavos: 14_400, desconto_centavos: 1_600 });
    expect(plano(r, "completo").mensalidade_final_centavos).toBe(18_000);
    expect(r.adesao_final_centavos).toBe(20_000);
    expect(r.participacao.valor_centavos).toBe(150_000);
  });
  it.each([0, 7, 20, 100, -5, 10.5])("cupom de %d%% não existe", (cupom_pct) =>
    expect(rodar({ cupom_pct })).toMatchObject({ codigo: "entrada_invalida" }));
  it("adesão combinada de zero vale, e a original fica guardada", () => {
    const r = ok({ plano: "basico", adesoes: { basico: 0 } });
    expect(plano(r, "basico")).toMatchObject({ adesao_original_centavos: 20_000, adesao_final_centavos: 0 });
    expect(r.adesao_final_centavos).toBe(0);
  });
  it("a adesão da cotação é a do plano escolhido", () => {
    const adesoes = { basico: 5_000, completo: 30_000 };
    expect(ok({ plano: "completo", adesoes }).adesao_final_centavos).toBe(30_000);
    expect(ok({ adesoes }).adesao_final_centavos).toBe(20_000);
  });
  it.each([-1, 10.5, NaN])("adesão de %d não vale", (basico) =>
    expect(rodar({ adesoes: { basico } })).toMatchObject({ codigo: "entrada_invalida" }));
});

describe("R25 e datas", () => {
  it("sete dias, virando mês, ano e fevereiro", () => {
    expect(ok().valida_ate).toBe("2026-12-21");
    expect(somarDias("2026-12-28", 7)).toBe("2027-01-04");
    expect(somarDias("2028-02-25", 7)).toBe("2028-03-03");
  });
  it.each(["2026-02-30", "14/12/2026", ""])("recusa a data %j", (data) => {
    expect(dataValida(data)).toBe(false);
    expect(rodar({ data })).toMatchObject({ codigo: "entrada_invalida" });
  });
  it("às 22h em São Paulo ainda é hoje, embora em UTC já seja amanhã", () =>
    expect(hojeNoBrasil(new Date("2026-12-16T01:00:00Z"))).toBe("2026-12-15"));
});

it.each([-1, 10.5, NaN])("valor FIPE de %d não vale", (valor_fipe_centavos) =>
  expect(rodar({ valor_fipe_centavos })).toMatchObject({ codigo: "entrada_invalida" }));

describe("entrada malformada vira entrada_invalida, sem derrubar o motor", () => {
  // Pela tela isso não chega, mas a Conferência aceita casos colados em JSON.
  it.each([
    ["sem marca", { marca: undefined }],
    ["marca nula", { marca: null }],
    ["marca em número", { marca: 123 }],
    ["sem modelo", { modelo: undefined }],
    ["modelo em lista", { modelo: ["Uno"] }],
    ["estado em número", { uf: 35 }],
    ["adicionais que não são lista", { adicionais: { basico: 5 } }],
    ["adicionais em texto", { adicionais: "reserva_15" }],
  ])("%s", (_, muda) =>
    expect(rodar(muda as unknown as Partial<EntradaDaCotacao>)).toMatchObject({
      status: "erro",
      codigo: "entrada_invalida",
    }));
  it("caminhão também precisa de marca e modelo em texto", () =>
    expect(rodar({ tipo: "caminhao", marca: undefined } as unknown as Partial<EntradaDaCotacao>)).toMatchObject({
      codigo: "entrada_invalida",
    }));
  it("marca vazia continua sendo veículo não coberto", () =>
    expect(rodar({ marca: "" })).toMatchObject({ status: "fora_da_tabela", motivo: "nao_coberto" }));
});
