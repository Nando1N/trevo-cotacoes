import "server-only";
import { redirect } from "next/navigation";
import { cache } from "react";
import { bancoDoUsuario } from "./servidor";

/** Quem está usando, ou null se não entrou ou foi desativado. */
export const perfilAtual = cache(async () => {
  const banco = await bancoDoUsuario();
  const { data: sessao } = await banco.auth.getClaims();
  if (!sessao) return null;
  const { data } = await banco
    .from("perfis")
    .select("id, nome, email, whatsapp, papel, base_id, ativo, bases(nome)")
    .eq("id", sessao.claims.sub)
    .maybeSingle();
  return data?.ativo ? data : null;
});

export async function exigirPerfil() {
  return (await perfilAtual()) ?? redirect("/entrar");
}

export async function exigirAdministrador() {
  const perfil = await exigirPerfil();
  if (perfil.papel !== "administrador") redirect("/");
  return perfil;
}
