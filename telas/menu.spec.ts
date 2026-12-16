import { expect, test } from "playwright/test";
import { entrar } from "./apoio";

test.afterEach(async ({ context }) => {
  // Não deixa a preferência de um teste vazar para o próximo.
  await context.clearCookies({ name: "menu-modo" });
  await context.clearCookies({ name: "menu-largura" });
});

test("o menu recolhe para só ícones, os links continuam com nome e a escolha fica guardada", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await entrar(page, "VENDEDOR");
  const sistema = page.locator(".sistema");
  await expect(sistema).toHaveAttribute("data-menu", "aberto");

  await page.getByRole("button", { name: "Recolher o menu" }).click();
  await expect(sistema).toHaveAttribute("data-menu", "compacto");
  const funil = page.getByRole("navigation", { name: "Principal" }).getByRole("link", { name: "Funil" });
  await expect(funil).toBeVisible();
  await expect.poll(async () => (await funil.boundingBox())!.width).toBeLessThan(80);

  await page.reload();
  await expect(sistema).toHaveAttribute("data-menu", "compacto");
  await funil.click();
  await expect(page).toHaveURL("/negociacoes");

  // A tecla [ abre de novo, fora dos campos.
  await page.locator("body").press("[");
  await expect(sistema).toHaveAttribute("data-menu", "aberto");
});

test("a largura do menu muda pela alça, também pelo teclado, sem passar dos limites", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await entrar(page, "VENDEDOR");
  const alca = page.getByRole("separator", { name: "Largura do menu" });
  const largura = async () => (await page.locator(".menu").boundingBox())!.width;
  const antes = await largura();

  await alca.focus();
  await alca.press("ArrowRight");
  await alca.press("ArrowRight");
  await expect.poll(largura).toBeGreaterThan(antes + 20);

  await alca.press("End");
  await expect(alca).toHaveAttribute("aria-valuenow", "352");
  await alca.press("Home");
  await expect(alca).toHaveAttribute("aria-valuenow", "240");

  // No mínimo, nenhum rótulo passa da borda do menu.
  const sobra = await page.evaluate(() => {
    const m = document.querySelector(".menu")!.getBoundingClientRect();
    return [...document.querySelectorAll(".menu nav a, .menu-quem")].filter((e) => e.getBoundingClientRect().right > m.right).length;
  });
  expect(sobra).toBe(0);

  await page.reload();
  await expect(alca).toHaveAttribute("aria-valuenow", "240");
});

test("no celular o menu é uma gaveta: abre, Esc fecha e devolve o foco, e navegar fecha", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await entrar(page, "VENDEDOR");
  const botao = page.getByRole("button", { name: "Menu" });
  const gaveta = page.locator("#menu");

  await botao.click();
  await expect(gaveta).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(gaveta).toBeHidden();
  await expect(botao).toBeFocused();

  await botao.click();
  await gaveta.getByRole("link", { name: "Histórico e propostas" }).click();
  await expect(page).toHaveURL("/cotacoes");
  await expect(gaveta).toBeHidden();
});
