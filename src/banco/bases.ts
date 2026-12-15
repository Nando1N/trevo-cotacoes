import "server-only";
import { bancoDoUsuario } from "./servidor";
import type { perfilAtual } from "./sessao";

type Perfil = NonNullable<Awaited<ReturnType<typeof perfilAtual>>>;

/** As bases pelas quais a pessoa pode cotar, com quantas regionais cada uma atende. */
export async function basesDe(perfil: Perfil) {
  const banco = await bancoDoUsuario();
  const { data } = await banco.from("bases").select("id, nome, base_regionais(regional_id)").order("nome");
  return (data ?? [])
    .filter((b) => perfil.papel === "administrador" || b.id === perfil.base_id)
    .map((b) => ({ id: b.id, nome: b.nome, regionais: b.base_regionais.length }));
}
