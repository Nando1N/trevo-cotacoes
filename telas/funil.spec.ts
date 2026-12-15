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
