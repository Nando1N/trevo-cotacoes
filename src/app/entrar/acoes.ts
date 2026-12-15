"use server";

import { redirect } from "next/navigation";
import { bancoDoUsuario } from "@/banco/servidor";
import type { Retorno } from "@/componentes/formulario";

export async function entrar(_: Retorno, dados: FormData): Promise<Retorno> {
  const banco = await bancoDoUsuario();
  const { data, error } = await banco.auth.signInWithPassword({
    email: String(dados.get("email") ?? "").trim(),
    password: String(dados.get("senha") ?? ""),
  });
  if (error) {
    if (error.status === 429) return { erro: "Muitas tentativas seguidas. Espere alguns minutos." };
    return { erro: "E-mail ou senha não conferem." };
  }
  const { data: perfil } = await banco.from("perfis").select("ativo").eq("id", data.user.id).maybeSingle();
  if (!perfil?.ativo) {
    await banco.auth.signOut();
    return { erro: "Este acesso está desativado. Fale com o administrador." };
  }
  redirect("/");
}

export async function sair() {
  const banco = await bancoDoUsuario();
  await banco.auth.signOut({ scope: "local" });
  redirect("/entrar");
}
