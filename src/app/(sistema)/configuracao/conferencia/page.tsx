import { CasosColados, ResultadoDaConferencia } from "@/componentes/conferencia";
import { TopoDoCartao } from "@/componentes/topo-do-cartao";
import { CabecalhoDaPagina, Trilha } from "@/ds/estrutura";
import { conferir } from "./acoes";

export const metadata = { title: "Conferência" };

export default async function Conferencia() {
  const r = await conferir();
  return (
    <>
      <Trilha passos={[{ rotulo: "Configuração", href: "/configuracao/regionais" }, { rotulo: "Conferência" }]} />
      <CabecalhoDaPagina
        titulo="Conferência"
        descricao="Os casos oficiais calculados agora, com as tabelas que estão no banco. Depois de mudar um preço, uma diferença aqui é esperada: confira se foi a que você queria."
      />
      <section className="cartao">
        <TopoDoCartao icone="check" titulo="Casos oficiais" apoio="Cada caso do teste calculado de novo, ao centavo." />
        {"erro" in r ? <p className="recado erro">{r.erro}</p> : <ResultadoDaConferencia casos={r.casos} />}
      </section>
      <section className="cartao">
        <TopoDoCartao icone="documento" titulo="Conferir outros casos" apoio="Cole casos no mesmo formato JSON dos oficiais." />
        <CasosColados />
      </section>
    </>
  );
}
