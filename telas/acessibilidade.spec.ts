import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "playwright/test";
import { entrar } from "./apoio";

// O axe confere as regras automáticas da WCAG 2.1 A e AA (contraste, nomes, rótulos, papéis, estrutura)
// em todas as rotas, nos dois temas, no celular e no computador. O que o axe não vê fica para a conferência à mão.
const REGRAS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"];

async function primeiroLink(page: Page, rota: string, seletor: string) {
  await page.goto(rota);
  return page.locator(seletor).first().getAttribute("href");
}

async function conferir(page: Page, rota: string) {
  await page.goto(rota);
  await page.waitForLoadState("networkidle");
  const { violations } = await new AxeBuilder({ page }).withTags(REGRAS).analyze();
  return violations.map((v) => `${rota}: ${v.id} (${v.nodes.length}) ${v.nodes[0]?.target.join(" ")}`);
}

for (const tema of ["claro", "escuro"] as const) {
  for (const largura of [390, 1440]) {
    test(`nenhuma violação automática da WCAG, tema ${tema}, ${largura} px`, async ({ page, context, baseURL }) => {
      test.setTimeout(240_000);
      await context.addCookies([{ name: "tema", value: tema, url: baseURL! }]);
      await page.setViewportSize({ width: largura, height: 900 });
      const achados: string[] = [];

      achados.push(...(await conferir(page, "/entrar")));
      await entrar(page, "ADMIN");
      const negociacao = await primeiroLink(page, "/negociacoes", ".ficha-funil h3 a");
      const proposta = await primeiroLink(page, "/cotacoes", "a[href^='/p/']");
      const plano = await primeiroLink(page, "/configuracao/planos", "a[href^='/configuracao/planos/']");
      const tabela = await primeiroLink(page, "/configuracao/tabelas", "a[href^='/configuracao/tabelas/']");
      const rotas = [
        "/",
        "/negociacoes",
        "/negociacoes/nova",
        negociacao,
        negociacao && `${negociacao}/cotar`,
        negociacao && `${negociacao}/editar`,
        "/cotacoes",
        "/configuracao/regionais",
        "/configuracao/bases",
        "/configuracao/servicos",
        "/configuracao/adicionais",
        "/configuracao/planos",
        plano,
        "/configuracao/tabelas",
        tabela,
        "/configuracao/usuarios",
        "/configuracao/conferencia",
        "/configuracao/design-system",
        "/rota-que-nao-existe",
        proposta,
        "/p/token-que-nao-existe",
      ].filter((r): r is string => Boolean(r));
      expect(rotas).toHaveLength(21); // mais o /entrar, acima: 22 rotas.
      for (const rota of rotas) achados.push(...(await conferir(page, rota)));
      expect(achados).toEqual([]);
    });
  }
}
