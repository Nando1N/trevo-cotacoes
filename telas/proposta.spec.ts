import { expect, test } from "playwright/test";
import { caso, entrar, novaNegociacao, reais } from "./apoio";

type Plano = { plano: string; mensalidade_final_centavos: number };

test("a proposta mostra o veículo, todos os serviços, os valores e o contato, e cabe no celular", async ({ page, browser, baseURL }) => {
  const c = caso("P01");
  await entrar(page, "VENDEDOR");
  await novaNegociacao(page, `Proposta Teste ${Date.now()}`, c);
  await page.getByLabel("Data da cotação").fill(c.entrada.data);
  await page.getByRole("button", { name: "Escolher Principal" }).click();
  // Os serviços que o cotador mostra são os mesmos que a proposta tem de mostrar.
  const servicos = await page.locator(".plano").evaluateAll((planos) =>
    planos.map((p) => [...p.querySelectorAll(".servicos li")].map((li) => li.textContent?.trim() ?? "")),
  );
  await page.getByRole("button", { name: "Gerar cotação" }).click();
  await page.waitForURL(/\/negociacoes\/[0-9a-f-]+$/);
  const link = (await page.getByRole("link", { name: "Ver proposta" }).first().getAttribute("href"))!;

  const visitante = await browser.newContext({ baseURL, viewport: { width: 360, height: 740 } });
  const celular = await visitante.newPage();
  await celular.goto(link);
  for (const titulo of ["Seu veículo", "Planos de proteção", "Serviços e coberturas", "Valores e condições"]) {
    await expect(celular.getByRole("heading", { name: titulo })).toBeVisible();
  }
  for (const p of c.esperado.planos as Plano[]) await expect(celular.locator(".ofertas")).toContainText(reais(p.mensalidade_final_centavos));
  await expect(celular.getByRole("article", { name: "Plano Principal" })).toContainText("Plano escolhido");

  // Nenhum serviço some: o nome de cada um aparece na parte de serviços.
  const parte = celular.locator("#servicos");
  const nomes = new Set(servicos.flat().map((s) => s.replace(/\s*\(só neste plano\)$/, "").split(" — ")[0]).filter(Boolean));
  expect(nomes.size).toBeGreaterThan(0);
  for (const nome of nomes) await expect(parte).toContainText(nome);

  await expect(celular.getByRole("link", { name: /Continuar/ }).first()).toHaveAttribute("href", /wa\.me/);
  expect(await celular.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);

  // No PDF, os botões somem e o conteúdo continua.
  await celular.emulateMedia({ media: "print" });
  await expect(celular.getByRole("button", { name: "Salvar em PDF" })).toBeHidden();
  await expect(parte).toBeVisible();
  await visitante.close();
});
