import { expect, test } from "playwright/test";
import { entrar } from "./apoio";

test("a coluna do funil mostra 10 por vez, e a busca acha o cliente", async ({ page }) => {
  await entrar(page, "ADMIN");
  await page.goto("/negociacoes");
  const coluna = page.getByRole("region", { name: "Cotação", exact: true });
  const total = Number(await coluna.locator("h2 span").innerText());
  test.skip(total <= 10, "o banco local precisa de mais de 10 negociações em Cotação");

  await expect(coluna.locator(".ficha-funil")).toHaveCount(10);
  const mais = coluna.getByRole("button", { name: /Mostrar mais/ });
  await expect(mais).toContainText(`10 de ${total}`);
  await mais.click();
  await expect(coluna.locator(".ficha-funil")).toHaveCount(Math.min(20, total));

  // Busca sem acento e por parte do nome.
  const nome = await coluna.locator(".ficha-funil h3").first().innerText();
  await page.getByRole("searchbox", { name: /Buscar no funil/ }).fill(nome.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase());
  await expect(page.getByRole("status")).toContainText("encontrada");
  await expect(page.locator(".ficha-funil", { hasText: nome }).first()).toBeVisible();
});

test("no celular, a nova negociação vem em passos e não avança com campo errado", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await entrar(page, "VENDEDOR");
  await page.goto("/negociacoes/nova");

  const cliente = page.getByRole("heading", { name: "Cliente", level: 2 });
  const veiculo = page.getByRole("heading", { name: "Veículo", level: 2 });
  const salvar = page.getByRole("button", { name: "Salvar e ver os planos" });
  await expect(page.getByRole("list", { name: "Passo 1 de 2" })).toBeVisible();
  await expect(cliente).toBeVisible();
  await expect(veiculo).toBeHidden();
  await expect(salvar).toBeHidden();

  // Sem os campos obrigatórios, fica no passo 1.
  await page.getByRole("button", { name: "Continuar" }).click();
  await expect(veiculo).toBeHidden();
  await expect(page.locator("[name=cliente_nome]")).toBeFocused();

  await page.locator("[name=cliente_nome]").fill("Ana Fernandes");
  await page.locator("[name=cliente_celular]").pressSequentially("11987654321");
  await page.getByRole("button", { name: "Continuar" }).click();
  await expect(page.getByRole("list", { name: "Passo 2 de 2" })).toBeVisible();
  await expect(veiculo).toBeVisible();
  await expect(cliente).toBeHidden();
  await expect(salvar).toBeVisible();

  await page.getByRole("button", { name: "Voltar" }).click();
  await expect(cliente).toBeVisible();
  await expect(page.locator("[name=cliente_nome]")).toHaveValue("Ana Fernandes");
});

test("no computador, cliente e veículo aparecem juntos, sem botões de passo", async ({ page }) => {
  await entrar(page, "VENDEDOR");
  await page.goto("/negociacoes/nova");
  await expect(page.getByRole("heading", { name: "Cliente", level: 2 })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Veículo", level: 2 })).toBeVisible();
  await expect(page.getByRole("button", { name: "Continuar" })).toBeHidden();
});
