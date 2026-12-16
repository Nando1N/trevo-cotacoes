/** O tema da área logada. Fica num cookie, que o layout lê já na primeira resposta: a tela não pisca. */
export const TEMAS = ["claro", "escuro", "sistema"] as const;
export type Tema = (typeof TEMAS)[number];

/** Qualquer valor estranho no cookie vira "sistema", que segue o aparelho. */
export const lerTema = (valor: string | undefined): Tema =>
  (TEMAS as readonly string[]).includes(valor ?? "") ? (valor as Tema) : "sistema";

/**
 * Preferências do menu lateral, também em cookie, pelo mesmo motivo: largura em pixels e modo.
 * Ficam neste navegador, como o tema. Nada vai para o banco.
 */
// Em pixels de tela com letra de 16 px. O CSS ainda garante o mínimo em rem (15rem), que cresce com a letra.
export const MENU_LARGURA = { minima: 240, padrao: 264, maxima: 352 } as const;
export type ModoDoMenu = "aberto" | "compacto";

export const lerLarguraDoMenu = (valor: string | undefined) => {
  const n = Number(valor);
  return Number.isFinite(n) && n > 0 ? Math.min(MENU_LARGURA.maxima, Math.max(MENU_LARGURA.minima, Math.round(n))) : MENU_LARGURA.padrao;
};
export const lerModoDoMenu = (valor: string | undefined): ModoDoMenu => (valor === "compacto" ? "compacto" : "aberto");
