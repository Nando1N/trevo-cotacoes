import { createClient } from "@supabase/supabase-js";
import { expect, type Page, test } from "playwright/test";
import { caso, entrar, novaNegociacao, reais } from "./apoio";

type Plano = { plano: string; mensalidade_final_centavos: number };
const principal = (id: string) =>
  (caso(id).esperado.planos as Plano[]).find((p) => p.plano === "principal")!.mensalidade_final_centavos;

async function trocarPreco(page: Page, adicional: string, preco: string) {
  await page.goto("/configuracao/adicionais");
  await page.locator(".lista-lateral a", { hasText: adicional }).click();
  const detalhe = page.locator(".detalhe");
  await expect(detalhe.getByRole("heading", { name: adicional })).toBeVisible();
  await detalhe.getByLabel("Preço por mês").fill(preco);
  await detalhe.getByRole("button", { name: "Salvar" }).click();
  await expect(detalhe.getByText("já vale nos planos")).toBeVisible();
}

test("vendedor não entra na configuração", async ({ page }) => {
  await entrar(page, "VENDEDOR");
  await expect(page.getByRole("link", { name: "Tabelas de preços" })).toHaveCount(0);
  await page.goto("/configuracao/tabelas");
  await expect(page).toHaveURL("/");
});

test("preço novo do adicional chega à cotação", async ({ page }) => {
  await entrar(page, "ADMIN");
  await trocarPreco(page, "Vidros em geral", "61,37");
  try {
    await novaNegociacao(page, `Adicional Teste ${Date.now()}`, caso("P01"));
    await expect(page.locator(".plano").first()).toContainText(reais(6137));
  } finally {
    await trocarPreco(page, "Vidros em geral", "60,00");
  }
});

test("reajuste: duplica, aplica 10% e só vale a partir da data", async ({ page }) => {
  const c = caso("P01");
  const antes = principal("P01");
  // Mesma conta do editor: meio centavo para cima.
  const depois = Math.floor((antes * 110 + 50) / 100);
  await entrar(page, "ADMIN");
  await page.goto("/configuracao/tabelas/sudeste-2026-09-30");
  await page.getByText("Duplicar para reajuste").click();
  await page.locator(".cadastro[open] [name=vigente_de]").fill("2031-01-15");
  await page.getByRole("button", { name: "Duplicar e abrir a nova" }).click();
  await page.waitForURL(/sudeste-2031-01-15$/);
  try {
    await page.getByLabel("Reajustar todas as mensalidades em").fill("10");
    await page.getByRole("button", { name: "Aplicar na tela" }).click();
    await page.getByRole("button", { name: "Salvar faixas de Carro" }).click();
    await expect(page.getByText("Faixas salvas")).toBeVisible();

    await novaNegociacao(page, `Reajuste Teste ${Date.now()}`, c);
    await page.getByLabel("Data da cotação").fill("2031-01-14");
    await expect(page.locator(".planos")).toContainText(reais(antes));
    await page.getByLabel("Data da cotação").fill("2031-01-15");
    await expect(page.locator(".planos")).toContainText(reais(depois));
  } finally {
    await page.goto("/configuracao/tabelas/sudeste-2031-01-15");
    await page.getByText("Vigência e adesão padrão").click();
    await page.getByRole("button", { name: "Excluir" }).click();
    await page.getByRole("button", { name: "Confirmar" }).click();
    await page.waitForURL(/\/configuracao\/tabelas$/);
  }
});

test("faixas que se encostam são recusadas com explicação", async ({ page }) => {
  await entrar(page, "ADMIN");
  await page.goto("/configuracao/tabelas/sul-2026-09-30?categoria=moto");
  const primeira = page.locator(".faixas li").first();
  const fim = primeira.getByLabel("até");
  const reaisDoFim = Number((await fim.inputValue()).replace(/\./g, "").replace(",", "."));
  await fim.fill(String(reaisDoFim + 1).replace(".", ","));
  await page.getByRole("button", { name: /^Salvar faixas/ }).click();
  await expect(page.getByText("Duas faixas se encostam")).toBeVisible();
});

test("conferência: os oficiais batem e um caso errado aponta a diferença", async ({ page }) => {
  await entrar(page, "ADMIN");
  await page.goto("/configuracao/conferencia");
  await expect(page.getByText("10 de 10 casos batem ao centavo.")).toBeVisible();
  const errado = structuredClone(caso("P01"));
  (errado.esperado.planos as Plano[])[0].mensalidade_final_centavos += 1;
  await page.getByLabel("Casos em JSON").fill(JSON.stringify(errado));
  await page.getByRole("button", { name: "Conferir" }).click();
  await expect(page.getByText("0 de 1 caso bate ao centavo.")).toBeVisible();
  await expect(page.getByText("planos[0].mensalidade_final_centavos", { exact: true })).toBeVisible();
});

test("usuário criado entra, e sem acesso sai na hora", async ({ page, browser, baseURL }) => {
  const email = `teste-${Date.now()}@trevo.example`;
  const senha = crypto.randomUUID();
  await entrar(page, "ADMIN");
  await page.goto("/configuracao/usuarios");
  await page.getByRole("link", { name: "Novo usuário" }).click();
  const novo = page.locator(".detalhe");
  await expect(novo.getByRole("heading", { name: "Novo usuário" })).toBeVisible();
  await novo.locator("[name=nome]").fill("Pessoa de Teste");
  await novo.locator("[name=whatsapp]").fill("11900000099");
  await novo.locator("[name=base_id]").selectOption({ index: 1 });
  await novo.locator("[name=email]").fill(email);
  await novo.locator("[name=senha]").fill(senha);
  await novo.getByRole("button", { name: "Criar acesso" }).click();
  const linha = page.locator(".lista-lateral a", { hasText: email });
  await expect(linha).toBeVisible();
  try {
    const outra = await (await browser.newContext({ baseURL })).newPage();
    await outra.goto("/entrar");
    await outra.locator("[name=email]").fill(email);
    await outra.locator("[name=senha]").fill(senha);
    await outra.locator("main button").click();
    await expect(outra.getByRole("heading", { name: "Olá, Pessoa" })).toBeVisible();

    await linha.click();
    const detalhe = page.locator(".detalhe");
    await expect(detalhe.getByRole("heading", { name: "Pessoa de Teste" })).toBeVisible();
    await detalhe.getByLabel("Acesso").selectOption("nao");
    await detalhe.getByRole("button", { name: "Salvar" }).click();
    await expect(detalhe.getByText("Usuário salvo.")).toBeVisible();
    await outra.goto("/negociacoes");
    await expect(outra).toHaveURL(/\/entrar/);
  } finally {
    const banco = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!);
    const { data } = await banco.from("perfis").delete().eq("email", email).select("id");
    if (data?.[0]) await banco.auth.admin.deleteUser(data[0].id);
  }
});
