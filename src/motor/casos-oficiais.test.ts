import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { type CasoDeConferencia, comparar, resumir } from "./conferencia";
import { cotar } from "./cotar";

const ARQUIVO = "dados/dados.json";
const dados = existsSync(ARQUIVO) ? JSON.parse(readFileSync(ARQUIVO, "utf8")) : null;
const casos: CasoDeConferencia[] = dados?.casos_de_conferencia.casos ?? [];

// Os preços reais não vão para o repositório público: sem o arquivo, este bloco é pulado.
describe.skipIf(!dados)("os 10 casos de conferência, ao centavo", () => {
  it("o arquivo traz os 10", () => expect(casos).toHaveLength(10));
  it.each(casos)("$id $titulo", ({ entrada, esperado }) => {
    expect(comparar(esperado, resumir(cotar(entrada, dados)))).toEqual([]);
  });
});
