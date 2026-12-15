import { expect, test } from "playwright/test";
import { caso, entrar, novaNegociacao, reais } from "./apoio";

type Plano = { plano: string; mensalidade_final_centavos: number };

test("do cliente à proposta aberta no celular, com os valores do P01", async ({ page, browser, baseURL }) => {
  const c = caso("P01");
  const planos = c.esperado.planos as Plano[];
  const { valor_centavos } = c.esperado.participacao as { valor_centavos: number };
  const cliente = `Marina Teste ${Date.now()}`;

  await entrar(page, "VENDEDOR");
  await novaNegociacao(page, cliente, c);
  await page.getByLabel("Data da cotação").fill(c.entrada.data);
  for (const p of planos) await expect(page.locator(".planos")).toContainText(reais(p.mensalidade_final_centavos));
  await page.getByRole("button", { name: "Escolher Principal" }).click();
  await expect(page.locator(".resumo .conta-total")).toContainText(
    reais(planos.find((p) => p.plano === "principal")!.mensalidade_final_centavos),
  );
  await expect(page.locator(".resumo")).toContainText(reais(valor_centavos));
  await page.getByRole("button", { name: "Gerar cotação" }).click();
  await page.waitForURL(/\/negociacoes\/[0-9a-f-]+$/);
  await expect(page.getByText("Não enviada")).toBeVisible();
  const link = (await page.getByRole("link", { name: "Ver proposta" }).first().getAttribute("href"))!;
  await page.getByRole("button", { name: "Já enviei de outro jeito" }).click();
  await expect(page.getByText("Enviada", { exact: true })).toBeVisible();

  // Outra pessoa, sem login, num celular estreito.
  const visitante = await browser.newContext({ baseURL, viewport: { width: 360, height: 740 } });
  const celular = await visitante.newPage();
  await celular.goto(link);
  await expect(celular.locator(".escolhida")).toContainText("Principal");
  for (const p of planos) await expect(celular.locator(".ofertas")).toContainText(reais(p.mensalidade_final_centavos));
  await expect(celular.getByText("98765-4321")).toHaveCount(0);
  expect(await celular.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await celular.waitForLoadState("networkidle");
  await visitante.close();

  await page.reload();
  await expect(page.getByText("Link aberto")).toBeVisible();
  await page.goto(`/cotacoes?busca=${encodeURIComponent(cliente)}`);
  await expect(page.locator(".lista tbody tr")).toHaveCount(1);
});

test("veículo acima do teto vira registro com o motivo", async ({ page }) => {
  await entrar(page, "VENDEDOR");
  await novaNegociacao(page, `Teto Teste ${Date.now()}`, caso("P06"));
  await page.getByRole("button", { name: "Registrar fora da tabela" }).click();
  await page.waitForURL(/\/negociacoes\/[0-9a-f-]+$/);
  await expect(page.getByText("Fora da tabela", { exact: true })).toBeVisible();
  await expect(page.getByRole("link", { name: "Ver proposta" })).toHaveCount(0);
});

test("adicionais, cupom e adesão combinada chegam à cotação", async ({ page }) => {
  const c = caso("P10");
  await entrar(page, "VENDEDOR");
  await novaNegociacao(page, `Cupom Teste ${Date.now()}`, c);
  await page.getByLabel("Data da cotação").fill(c.entrada.data);
  await page.getByText("10%", { exact: true }).click();
  for (const p of c.esperado.planos as Plano[]) {
    await expect(page.locator(".planos")).toContainText(reais(p.mensalidade_final_centavos));
  }
  const principal = page.locator(".plano", { has: page.getByRole("heading", { name: "Principal" }) });
  await principal.getByRole("button", { name: "Escolher" }).click();
  await principal.getByRole("button", { name: "Combinar outro valor" }).click();
  await page.getByLabel("Adesão combinada do Principal").fill("100,00");
  await expect(page.locator(".resumo")).toContainText(reais(10000));
  await page.getByRole("button", { name: "Gerar cotação" }).click();
  await page.waitForURL(/\/negociacoes\/[0-9a-f-]+$/);
  await expect(page.locator(".destaque")).toContainText(reais(10000));
});
