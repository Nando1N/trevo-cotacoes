import { expect, test } from "playwright/test";
import { entrar } from "./apoio";

test("os campos formatam enquanto se digita e o estado se acha pelo nome", async ({ page }) => {
  await entrar(page, "VENDEDOR");
  await page.goto("/negociacoes/nova");

  const celular = page.locator("[name=cliente_celular]");
  await celular.pressSequentially("11987654321");
  await expect(celular).toHaveValue("(11) 98765-4321");
  // Colado do WhatsApp, com o +55 e espaços.
  await celular.fill("+55 11 98765 4321");
  await expect(celular).toHaveValue("(11) 98765-4321");
  await page.locator("[name=placa]").pressSequentially("abc1d23x");
  await expect(page.locator("[name=placa]")).toHaveValue("ABC-1D23");
  await page.locator("input[name=ano_modelo]").pressSequentially("20a18");
  await expect(page.locator("input[name=ano_modelo]")).toHaveValue("2018");
  await page.getByLabel("Valor FIPE").pressSequentially("abc77.829,00");
  await expect(page.getByLabel("Valor FIPE")).toHaveValue("77.829,00");

  // Sem acento e só pelo teclado: "sao", Enter.
  const estado = page.getByRole("combobox", { name: "Estado onde circula" });
  await estado.pressSequentially("sao");
  await expect(page.getByRole("option")).toHaveText(["São Paulo (SP)"]);
  await expect(page.getByRole("option").locator("b")).toHaveText("São");
  await estado.press("Enter");
  await expect(estado).toHaveValue("São Paulo (SP)");
  await expect(page.locator("input[type=hidden][name=uf]")).toHaveValue("SP");

  // A sigla também acha, e Esc fecha sem trocar.
  await estado.fill("pr");
  await expect(page.getByRole("option").first()).toHaveText("Paraná (PR)");
  await estado.press("Escape");
  await expect(page.getByRole("option")).toHaveCount(0);
  await expect(page.locator("input[type=hidden][name=uf]")).toHaveValue("SP");

  // O que não bate com estado nenhum não fica no campo.
  await estado.fill("xyz");
  await expect(page.getByText('Nada com "xyz".')).toBeVisible();
  await estado.blur();
  await expect(estado).toHaveValue("São Paulo (SP)");
});

test("o erro do servidor marca o campo certo e leva o cursor até ele", async ({ page }) => {
  await entrar(page, "ADMIN");
  await page.goto("/configuracao/usuarios");
  await page.getByRole("link", { name: "Novo usuário" }).click();
  const novo = page.locator(".detalhe");
  await expect(novo.getByRole("heading", { name: "Novo usuário" })).toBeVisible();
  await novo.locator("[name=nome]").fill("Pessoa Repetida");
  await novo.locator("[name=whatsapp]").fill("11900000098");
  await novo.locator("[name=base_id]").selectOption({ index: 1 });
  // O e-mail de quem já tem acesso: o servidor recusa e aponta o campo.
  await novo.locator("[name=email]").fill(process.env.SEED_ADMIN_EMAIL!);
  await novo.locator("[name=senha]").fill(crypto.randomUUID());
  await novo.getByRole("button", { name: "Criar acesso" }).click();

  const email = novo.locator("[name=email]");
  await expect(novo.getByRole("alert")).toHaveText("Já existe um acesso com esse e-mail.");
  await expect(email).toHaveAttribute("aria-invalid", "true");
  await expect(email).toBeFocused();
  await email.pressSequentially("x");
  await expect(email).not.toHaveAttribute("aria-invalid");
});
