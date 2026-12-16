import { expect, test } from "playwright/test";
import { entrar } from "./apoio";

test("o tema escolhido fica guardado, e a proposta do cliente continua clara", async ({ page }) => {
  await entrar(page, "VENDEDOR");
  const fundo = () => page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  const claro = await page.evaluate(() => {
    document.querySelector("[data-tema]")?.setAttribute("data-tema", "claro");
    return getComputedStyle(document.body).backgroundColor;
  });

  await page.getByRole("button", { name: "Escuro" }).click();
  await expect(page.getByRole("button", { name: "Escuro" })).toHaveAttribute("aria-pressed", "true");
  const escuro = await fundo();
  expect(escuro).not.toBe(claro);

  // Recarregou: continua escuro, sem precisar de script, porque o cookie chega ao servidor.
  await page.reload();
  await expect(page.locator(".sistema")).toHaveAttribute("data-tema", "escuro");
  expect(await fundo()).toBe(escuro);

  // A proposta é um documento que o cliente imprime: não segue o tema de quem vende.
  await page.goto("/cotacoes");
  const link = await page.locator("a[href^='/p/']").first().getAttribute("href");
  if (link) {
    await page.goto(link);
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).colorScheme)).toBe("light");
  }

  await page.goto("/");
  await page.getByRole("button", { name: "Claro" }).click();
  expect(await fundo()).toBe(claro);
});

test("os atalhos levam às telas e não atrapalham quem digita", async ({ page }) => {
  await entrar(page, "VENDEDOR");

  await page.keyboard.press("?");
  const janela = page.getByRole("dialog", { name: "Atalhos do teclado" });
  await expect(janela).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(janela).toBeHidden();

  await page.keyboard.press("n");
  await expect(page).toHaveURL(/\/negociacoes\/nova$/);

  // Digitando num campo, a letra é letra.
  const nome = page.locator("[name=cliente_nome]");
  await nome.click();
  await page.keyboard.type("Ana Fernandes");
  await expect(nome).toHaveValue("Ana Fernandes");
  await expect(page).toHaveURL(/\/negociacoes\/nova$/);

  // Ctrl+Enter salva o formulário: o navegador barra porque faltam campos obrigatórios.
  await page.keyboard.press("Control+Enter");
  await expect(page.locator("[name=cliente_celular]")).toBeFocused();

  await page.locator("h1").click();
  await page.keyboard.press("/");
  await expect(page).toHaveURL(/\/cotacoes\?foco=busca$/);
  await expect(page.getByRole("searchbox", { name: "Buscar por cliente ou número" })).toBeFocused();

  await page.locator("h1").click();
  await page.keyboard.press("f");
  await expect(page).toHaveURL(/\/negociacoes$/);
});
