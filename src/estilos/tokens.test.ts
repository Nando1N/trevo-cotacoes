import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

/**
 * Os tokens de cor passam no contraste WCAG AA nos dois temas.
 * Texto: 4,5:1. Borda de controle, anel de foco e símbolo: 3:1 (WCAG 1.4.11).
 */
const css = readFileSync(new URL("./tokens.css", import.meta.url), "utf8");
const bloco = css.slice(css.indexOf(":root {"), css.indexOf("@media"));
const tokens = new Map<string, string>();
for (const [, nome, valor] of bloco.matchAll(/(--[\w-]+):\s*([^;]+);/g)) tokens.set(nome, valor.trim());

type Tema = "claro" | "escuro";

/** Resolve var() e light-dark() até chegar numa cor #rrggbb. */
function cor(valor: string, tema: Tema, profundidade = 0): string {
  if (profundidade > 10) throw new Error(`ciclo em ${valor}`);
  const ld = valor.match(/^light-dark\((.+)\)$/);
  if (ld) {
    const [claro, escuro] = dividir(ld[1]);
    return cor(tema === "claro" ? claro : escuro, tema, profundidade + 1);
  }
  const v = valor.match(/^var\((--[\w-]+)\)$/);
  if (v) {
    const alvo = tokens.get(v[1]);
    if (!alvo) throw new Error(`token inexistente: ${v[1]}`);
    return cor(alvo, tema, profundidade + 1);
  }
  if (/^#[0-9a-f]{6}$/i.test(valor)) return valor.toLowerCase();
  throw new Error(`valor que o teste não sabe ler: ${valor}`);
}

/** Divide "a, b" no nível de fora, respeitando parênteses. */
function dividir(s: string): [string, string] {
  let nivel = 0;
  for (let i = 0; i < s.length; i++) {
    if (s[i] === "(") nivel++;
    else if (s[i] === ")") nivel--;
    else if (s[i] === "," && nivel === 0) return [s.slice(0, i).trim(), s.slice(i + 1).trim()];
  }
  throw new Error(`light-dark sem vírgula: ${s}`);
}

function luminancia(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contraste(a: string, b: string) {
  const [l1, l2] = [luminancia(a), luminancia(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
}

const FUNDOS = ["--background", "--surface", "--surface-secondary", "--surface-elevated"];
const TEXTO: [string, string[]][] = [
  ["--foreground", FUNDOS],
  ["--muted", FUNDOS],
  ["--subtle", ["--background", "--surface", "--surface-elevated"]],
  ["--primary-text", FUNDOS],
  ["--on-primary", ["--primary", "--primary-hover", "--primary-active"]],
  ["--on-primary-subtle", ["--primary-subtle"]],
  ["--success", ["--success-subtle", "--surface"]],
  ["--warning", ["--warning-subtle", "--surface"]],
  ["--danger", ["--danger-subtle", "--surface"]],
  ["--on-danger", ["--danger"]],
  ["--info", ["--info-subtle", "--surface"]],
  ["--on-warning-solid", ["--warning-solid"]],
  ["--foreground", ["--surface-hover", "--primary-subtle"]],
];
const INTERFACE: [string, string[]][] = [
  ["--border-control", ["--background", "--surface"]],
  ["--focus-ring", FUNDOS],
  ["--primary", ["--background", "--surface"]],
  ["--marca-simbolo", ["--background", "--surface"]],
];

describe.each<Tema>(["claro", "escuro"])("tema %s", (tema) => {
  it.each(TEXTO.flatMap(([t, fs]) => fs.map((f) => [t, f] as const)))("texto %s sobre %s: 4,5:1", (t, f) => {
    const c = contraste(cor(tokens.get(t)!, tema), cor(tokens.get(f)!, tema));
    expect(c, `${t} sobre ${f} = ${c.toFixed(2)}:1`).toBeGreaterThanOrEqual(4.5);
  });
  it.each(INTERFACE.flatMap(([t, fs]) => fs.map((f) => [t, f] as const)))("contorno %s sobre %s: 3:1", (t, f) => {
    const c = contraste(cor(tokens.get(t)!, tema), cor(tokens.get(f)!, tema));
    expect(c, `${t} sobre ${f} = ${c.toFixed(2)}:1`).toBeGreaterThanOrEqual(3);
  });
});

describe("tokens", () => {
  it("nenhum token aponta para um que não existe", () => {
    for (const [nome, valor] of tokens)
      for (const [, ref] of valor.matchAll(/var\((--[\w-]+)/g))
        if (!ref.startsWith("--font-inter")) expect(tokens.has(ref), `${nome} usa ${ref}`).toBe(true);
  });
});
