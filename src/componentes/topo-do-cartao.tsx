import type { ReactNode } from "react";
import { Icone, type NomeDoIcone } from "@/ds/icone";
import "@/estilos/telas/cartoes.css";

/** Topo de um cartão: ícone num quadrado verde-claro, título, uma linha de apoio e, à direita, uma ação. */
export function TopoDoCartao({
  icone,
  titulo,
  apoio,
  nivel = 2,
  children,
}: {
  icone: NomeDoIcone;
  titulo: ReactNode;
  apoio?: ReactNode;
  nivel?: 2 | 3;
  children?: ReactNode;
}) {
  const Titulo = nivel === 2 ? "h2" : "h3";
  return (
    <div className="topo-do-cartao">
      <span className="icone-do-cartao">
        <Icone nome={icone} tamanho={20} />
      </span>
      <div className="titulo-do-cartao">
        <Titulo>{titulo}</Titulo>
        {apoio && <p>{apoio}</p>}
      </div>
      {children && <div className="acao-do-cartao">{children}</div>}
    </div>
  );
}
