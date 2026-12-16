import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// Guarda contra erro de CSS que nenhum teste de tela vê: o navegador descarta o valor em silêncio.
const ARQUIVOS = [
  "src/app/globals.css",
  "src/app/p/[token]/proposta.css",
  "src/estilos/tokens.css",
  "src/ds/ds.css",
  "src/app/(sistema)/configuracao/design-system/demonstracao.css",
  // O CSS de cada tela, que a própria tela importa.
  ...readdirSync("src/estilos/telas")
    .filter((a) => a.endsWith(".css"))
    .map((a) => `src/estilos/telas/${a}`),
];
const css = Object.fromEntries(ARQUIVOS.map((a) => [a, readFileSync(a, "utf8")]));
const definicoes = (texto: string) =>
  [...texto.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)].map(([, nome, valor]) => ({ nome, valor }));
// A proposta também usa as variáveis do globals.css. --letra e --font-inter vêm do next/font, --planos do style das faixas e --menu-largura do layout.
const definidas = new Set([...Object.values(css).flatMap((t) => definicoes(t).map((d) => d.nome)), "--letra", "--font-inter", "--planos", "--menu-largura"]);

describe.each(ARQUIVOS)("%s", (arquivo) => {
  it("nenhuma variável aponta para ela mesma", () => {
    expect(definicoes(css[arquivo]).filter((d) => d.valor.includes(`var(${d.nome})`))).toEqual([]);
  });

  it("toda variável usada existe", () => {
    const usadas = [...css[arquivo].matchAll(/var\((--[\w-]+)/g)].map(([, nome]) => nome);
    expect([...new Set(usadas.filter((n) => !definidas.has(n)))]).toEqual([]);
  });
});
