import { readFileSync } from "node:fs";
import type { Page } from "playwright/test";
import type { CasoDeConferencia } from "@/motor/conferencia";

const { casos } = JSON.parse(readFileSync("dados/dados.json", "utf8")).casos_de_conferencia;
export const caso = (id: string): CasoDeConferencia =>
  casos.find((c: CasoDeConferencia) => c.id === id);

/** Como a tela escreve: o Intl usa um espaço que não quebra depois do R$. */
export const reais = (centavos: number) =>
  new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(centavos / 100);

export async function entrar(pagina: Page, quem: "ADMIN" | "VENDEDOR") {
  await pagina.goto("/entrar");
  await pagina.getByLabel("E-mail").fill(process.env[`SEED_${quem}_EMAIL`]!);
  await pagina.locator("[name=senha]").fill(process.env[`SEED_${quem}_SENHA`]!);
  await pagina.locator("main button").click();
  await pagina.waitForURL("/");
}

/** Preenche à mão, como quando a FIPE está fora do ar. */
export async function novaNegociacao(pagina: Page, cliente: string, c: CasoDeConferencia) {
  const v = c.entrada;
  await pagina.goto("/negociacoes/nova");
  await pagina.locator("[name=cliente_nome]").fill(cliente);
  await pagina.locator("[name=cliente_celular]").fill("(11) 98765-4321");
  if (v.tipo !== "carro") await pagina.locator(`[name=tipo][value=${v.tipo}]`).check();
  await pagina.locator("[name=marca]").fill(v.marca);
  await pagina.locator("[name=modelo]").fill(v.modelo);
  const ano = pagina.locator("input[name=ano_modelo]:not([type=hidden])");
  await ano.fill(String(v.ano_modelo ?? ""));
  await pagina.getByLabel("Valor FIPE").fill((v.valor_fipe_centavos / 100).toFixed(2).replace(".", ","));
  if (v.uf) {
    // O estado é um campo de busca: digita a sigla e escolhe na lista.
    await pagina.getByRole("combobox", { name: "Estado onde circula" }).fill(v.uf);
    await pagina.getByRole("option").filter({ hasText: `(${v.uf})` }).click();
  }
  await pagina.getByRole("button", { name: "Salvar e ver os planos" }).click();
  await pagina.waitForURL(/\/cotar$/);
}
