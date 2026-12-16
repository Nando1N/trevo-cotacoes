/** O tema da área logada. Fica num cookie, que o layout lê já na primeira resposta: a tela não pisca. */
export const TEMAS = ["claro", "escuro", "sistema"] as const;
export type Tema = (typeof TEMAS)[number];

/** Qualquer valor estranho no cookie vira "sistema", que segue o aparelho. */
export const lerTema = (valor: string | undefined): Tema =>
  (TEMAS as readonly string[]).includes(valor ?? "") ? (valor as Tema) : "sistema";
