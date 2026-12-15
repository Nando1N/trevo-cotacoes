"use server";

import { bancoDoUsuario, bancoPublico } from "@/banco/servidor";

/** Anota que o link foi aberto. Quem está logado é da equipe e não conta. */
export async function registrarAcesso(token: string) {
  if (typeof token !== "string" || token.length > 64) return;
  const { data } = await (await bancoDoUsuario()).auth.getClaims();
  if (data) return;
  await bancoPublico().rpc("registrar_acesso", { p_token: token });
}
