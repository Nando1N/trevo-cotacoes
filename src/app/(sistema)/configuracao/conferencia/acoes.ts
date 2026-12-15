"use server";

import { bancoDoUsuario } from "@/banco/servidor";
import { exigirAdministrador } from "@/banco/sessao";
import { calcular } from "@/cotacao/calcular";
import { type CasoDeConferencia, comparar, type Diferenca, resumir } from "@/motor/conferencia";
import type { EntradaDaCotacao } from "@/motor/tipos";

export type Conferido = {
  id: string;
  titulo: string;
  obtido: Record<string, unknown>;
  /** null quando o caso colado não traz o resultado esperado. */
  diferencas: Diferenca[] | null;
};

const LIMITE = 100;

/** Roda os casos contra as tabelas que estão no banco agora, pelo mesmo caminho de uma cotação. */
export async function conferir(colado?: string): Promise<{ erro: string } | { casos: Conferido[] }> {
  await exigirAdministrador();
  const banco = await bancoDoUsuario();
  let casos: CasoDeConferencia[];
  if (colado === undefined) {
    const { data, error } = await banco.from("casos_de_conferencia").select("*").order("id");
    if (error) return { erro: "Os casos não puderam ser lidos." };
    casos = data as unknown as CasoDeConferencia[];
  } else {
    let lido: unknown;
    try {
      lido = JSON.parse(colado);
    } catch {
      return { erro: "O texto não é um JSON válido. Cole o caso inteiro, com as chaves." };
    }
    const raiz = lido as { casos?: unknown; casos_de_conferencia?: { casos?: unknown } } | null;
    const lista = raiz?.casos_de_conferencia?.casos ?? raiz?.casos ?? lido;
    casos = (Array.isArray(lista) ? lista : [lista]) as CasoDeConferencia[];
    if (!casos.length || casos.length > LIMITE) return { erro: `Cole de 1 a ${LIMITE} casos por vez.` };
    if (casos.some((c) => c === null || typeof c !== "object")) return { erro: "Cada caso precisa ser um objeto." };
  }
  const conferidos: Conferido[] = [];
  for (const [i, c] of casos.entries()) {
    // Aceita o caso completo ou só a entrada.
    const entrada = (c.entrada ?? c) as EntradaDaCotacao;
    const obtido = resumir(await calcular(banco, entrada));
    conferidos.push({
      id: String(c.id ?? i + 1),
      titulo: String(c.titulo ?? [entrada.marca, entrada.modelo].filter(Boolean).join(" ")),
      obtido,
      diferencas: c.esperado ? comparar(c.esperado, obtido) : null,
    });
  }
  return { casos: conferidos };
}
