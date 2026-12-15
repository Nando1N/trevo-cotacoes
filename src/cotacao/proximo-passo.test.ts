import { describe, expect, it } from "vitest";
import { proximoPasso, type UltimaCotacao } from "./proximo-passo";

const hoje = "2026-12-15";
const cotacao = { status: "ok", valida_ate: "2026-12-22", enviada_em: null, primeiro_acesso_em: null };
const passo = (c: Partial<NonNullable<UltimaCotacao>>, etapa = "cotacao") =>
  proximoPasso(etapa, { ...cotacao, ...c }, hoje)?.acao;

describe("próximo passo da negociação", () => {
  it("terminou: não cobra nada", () => {
    expect(passo({}, "venda")).toBeUndefined();
    expect(passo({}, "perdida")).toBeUndefined();
  });
  it("sem cotação, pede para cotar", () => expect(proximoPasso("novo_lead", null, hoje)?.acao).toBe("Cotar"));
  it("fora da tabela, pede um retorno", () =>
    expect(passo({ status: "fora_da_tabela" })).toBe("Dar um retorno"));
  it("pronta e parada, pede para enviar", () => expect(passo({})).toBe("Enviar a proposta"));
  it("vale no último dia e vence no seguinte", () => {
    expect(passo({ enviada_em: "2026-12-15T12:00:00Z", valida_ate: hoje })).toBe("Fechar a venda");
    expect(passo({ enviada_em: "2026-12-15T12:00:00Z", valida_ate: "2026-12-14" })).toBe("Cotar de novo");
  });
  it("link aberto, pede para chamar", () =>
    expect(passo({ enviada_em: "2026-12-15T12:00:00Z", primeiro_acesso_em: "2026-12-15T13:00:00Z" })).toBe(
      "Chamar o cliente",
    ));
  it("enviada há pouco é a vez do cliente; dois dias depois, confirma se chegou", () => {
    expect(passo({ enviada_em: "2026-12-14T15:00:00Z" })).toBeUndefined();
    expect(passo({ enviada_em: "2026-12-13T15:00:00Z" })).toBe("Confirmar se chegou");
  });
  it("conta o dia no horário de Brasília", () =>
    // 1h de 14/12 em UTC ainda é 13/12 no Brasil.
    expect(passo({ enviada_em: "2026-12-14T01:00:00Z" })).toBe("Confirmar se chegou"));
});
