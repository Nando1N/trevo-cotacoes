import { exigirAdministrador } from "@/banco/sessao";

/** Quem não é administrador volta para o início. O banco também recusa, se alguém tentar por fora. */
export default async function Configuracao({ children }: { children: React.ReactNode }) {
  await exigirAdministrador();
  return children;
}
