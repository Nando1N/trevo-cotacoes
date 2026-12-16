import { expect, test } from "playwright/test";
import { entrar } from "./apoio";

const PAGINA = "/configuracao/design-system";

test("o vendedor não abre a página do Design System", async ({ page }) => {
  await entrar(page, "VENDEDOR");
  await page.goto(PAGINA);
  await expect(page).toHaveURL("/");
});

test("a página do Design System não rola para o lado, do celular ao monitor largo", async ({ page }) => {
  await entrar(page, "ADMIN");
  for (const largura of [320, 768, 1440]) {
    await page.setViewportSize({ width: largura, height: 900 });
    await page.goto(PAGINA);
    await expect(page.getByRole("heading", { level: 1, name: "Design System" })).toBeVisible();
    const sobra = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    expect(sobra, `rolagem lateral em ${largura}px`).toBeLessThanOrEqual(0);
  }
});

test("janela, confirmação, menu e aviso funcionam pelo teclado", async ({ page }) => {
  await entrar(page, "ADMIN");
  await page.goto(PAGINA);

  // Janela: abre, prende o foco, Esc fecha e o foco volta ao botão.
  const abrir = page.getByRole("button", { name: "Abrir janela" });
  await abrir.click();
  const janela = page.getByRole("dialog", { name: "Combinar outro valor de adesão" });
  await expect(janela).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(janela).toBeHidden();
  await expect(abrir).toBeFocused();

  // Confirmação de algo que não tem volta: o foco começa no Cancelar.
  await page.getByRole("button", { name: "Marcar como perdida" }).click();
  const confirmacao = page.getByRole("dialog", { name: "Marcar como perdida?" });
  await expect(confirmacao.getByRole("button", { name: "Cancelar" })).toBeFocused();
  await confirmacao.getByRole("button", { name: "Cancelar" }).click();
  await expect(confirmacao).toBeHidden();

  // Menu: seta para baixo abre no primeiro item, seta anda, Esc fecha e devolve o foco.
  const botaoDoMenu = page.getByRole("button", { name: "Mais ações" });
  await botaoDoMenu.focus();
  await page.keyboard.press("ArrowDown");
  await expect(page.getByRole("menuitem", { name: "Copiar link" })).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await expect(page.getByRole("menuitem", { name: "Ver proposta" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("menu")).toBeHidden();
  await expect(botaoDoMenu).toBeFocused();

  // Escolher um item mostra o aviso, que o leitor de tela fala.
  await botaoDoMenu.press("Enter");
  await page.getByRole("menuitem", { name: "Copiar link" }).click();
  await expect(page.locator(".ds-avisos")).toContainText("Link copiado.");
});

test("formulário: erro ligado ao campo, interruptor e foco visível", async ({ page }) => {
  await entrar(page, "ADMIN");
  await page.goto(PAGINA);

  const email = page.getByLabel("E-mail (opcional)");
  await expect(email).toHaveAttribute("aria-invalid", "true");
  await expect(email).toHaveAccessibleDescription(/Falta o @/);

  const interruptor = page.getByRole("switch", { name: "Avisar quando o link for aberto" });
  await expect(interruptor).toBeChecked();
  await interruptor.click({ force: true });
  await expect(interruptor).not.toBeChecked();

  // Foco pelo teclado desenha o anel.
  await page.getByRole("button", { name: "Gerar cotação" }).focus();
  await page.keyboard.press("Shift+Tab");
  await page.keyboard.press("Tab");
  const anel = await page.evaluate(() => getComputedStyle(document.activeElement!).outlineStyle);
  expect(anel).toBe("solid");
});

test("o seletor do Design System troca o tema da tela e guarda a escolha", async ({ page }) => {
  await entrar(page, "ADMIN");
  await page.goto(PAGINA);
  const seletor = page.locator(".ds-cabecalho-pagina");
  const fundo = () => page.evaluate(() => getComputedStyle(document.querySelector(".ds-demo")!).backgroundColor);

  await seletor.getByRole("button", { name: "Claro" }).click();
  const claro = await fundo();
  await seletor.getByRole("button", { name: "Escuro" }).click();
  await expect(seletor.getByRole("button", { name: "Escuro" })).toHaveAttribute("aria-pressed", "true");
  await expect.poll(fundo).not.toBe(claro);

  await page.reload();
  await expect(page.locator("[data-tema]").first()).toHaveAttribute("data-tema", "escuro");

  await page.locator(".ds-cabecalho-pagina").getByRole("button", { name: "Claro" }).click();
  await expect.poll(fundo).toBe(claro);
});
