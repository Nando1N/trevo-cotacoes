import { TopoDaConfiguracao } from "@/componentes/cadastro";
import { CasosColados, ResultadoDaConferencia } from "@/componentes/conferencia";
import { conferir } from "./acoes";

export const metadata = { title: "Conferência" };

export default async function Conferencia() {
  const r = await conferir();
  return (
    <>
      <TopoDaConfiguracao titulo="Conferência">
        Os casos oficiais calculados agora, com as tabelas que estão no banco. Depois de mudar um preço, uma diferença
        aqui é esperada: confira se foi a que você queria.
      </TopoDaConfiguracao>
      <section className="cartao">
        {"erro" in r ? <p className="recado erro">{r.erro}</p> : <ResultadoDaConferencia casos={r.casos} />}
      </section>
      <section className="cartao">
        <h2>Conferir outros casos</h2>
        <CasosColados />
      </section>
    </>
  );
}
