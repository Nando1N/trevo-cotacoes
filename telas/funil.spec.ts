import { expect, test } from "playwright/test";
import { caso, entrar, novaNegociacao } from "./apoio";

test("arrastar muda a etapa, e perder pede o motivo", async ({ page }) => {
  const cliente = `Arrasta Teste ${Date.now()}`;
  await entrar(page, "VENDEDOR");
  await novaNegociacao(page, cliente, caso("P01"));
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/negociacoes");
  const coluna = (nome: string) => page.getByRole("region", { name: nome, exact: true });
  const cartao = page.locator(".ficha-funil", { hasText: cliente });

  await cartao.dragTo(coluna("Em negociação").getByRole("heading", { level: 2 }));
  await expect(coluna("Em negociação")).toContainText(cliente);
  await page.reload();
  await expect(coluna("Em negociação")).toContainText(cliente);

  await cartao.dragTo(coluna("Perdida").getByRole("heading", { level: 2 }));
  await cartao.getByLabel("Motivo da perda").selectOption("Achou caro");
  await expect(coluna("Perdida")).toContainText(cliente);
  await expect(cartao).toContainText("Achou caro");
});

test("no celular aparece uma etapa por vez", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await entrar(page, "VENDEDOR");
  await page.goto("/negociacoes");
  await page.getByRole("button", { name: /^Venda/ }).click();
  await expect(page.locator(".coluna:visible")).toHaveCount(1);
  await expect(page.getByRole("region", { name: "Venda" })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("o cartão abre a negociação, o menu de ações não atrapalha, e todos têm a mesma altura", async ({ page }) => {
  await entrar(page, "ADMIN");
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/negociacoes");
  const alturas = await page
    .locator(".coluna .ficha-funil")
    .evaluateAll((fichas) => [...new Set(fichas.map((f) => Math.round(f.getBoundingClientRect().height)))]);
  expect(alturas).toHaveLength(1);

  const cartao = page.locator(".ficha-funil").first();
  const nome = await cartao.locator("h3").innerText();
  // O menu abre pelo teclado e não leva para a negociação.
  const menu = cartao.getByRole("button", { name: `Ações da negociação de ${nome}` });
  await menu.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("menuitem", { name: "Abrir a negociação" })).toBeFocused();
  await expect(page).toHaveURL("/negociacoes");
  await page.keyboard.press("Escape");
  await expect(menu).toBeFocused();

  // Clicar no meio do cartão, fora do nome, abre a negociação.
  await cartao.click({ position: { x: 60, y: 120 } });
  await page.waitForURL(/\/negociacoes\/[0-9a-f-]+$/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText(nome.split(" ")[0]);

  await page.goBack();
  await page.locator(".ficha-funil").first().getByRole("button", { name: /Ações da negociação/ }).click();
  await page.getByRole("menuitem", { name: "Cotar" }).click();
  await page.waitForURL(/\/cotar$/);
});
