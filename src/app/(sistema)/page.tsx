import { exigirPerfil } from "@/banco/sessao";

export default async function Inicio() {
  const perfil = await exigirPerfil();
  return <h1>Olá, {perfil.nome.split(" ")[0]}</h1>;
}
