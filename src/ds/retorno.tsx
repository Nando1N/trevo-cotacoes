import type { ReactNode } from "react";
import { Icone, type NomeDoIcone } from "./icone";

type TomDoAlerta = "info" | "sucesso" | "atencao" | "perigo";
const ICONE: Record<TomDoAlerta, NomeDoIcone> = { info: "info", sucesso: "check", atencao: "alerta", perigo: "alerta" };

/**
 * Alerta dentro da página. Erro e atenção são lidos na hora (role="alert");
 * informação e sucesso entram na fila do leitor (role="status").
 */
export function Alerta({
  tom = "info",
  titulo,
  children,
  acoes,
}: {
  tom?: TomDoAlerta;
  titulo?: string;
  children: ReactNode;
  acoes?: ReactNode;
}) {
  return (
    <div className="ds-alerta" data-tom={tom} role={tom === "perigo" || tom === "atencao" ? "alert" : "status"}>
      <Icone nome={ICONE[tom]} tamanho={20} />
      <div>
        {titulo && <b>{titulo}</b>}
        <p>{children}</p>
      </div>
      <span />
      {acoes && <div className="ds-acoes">{acoes}</div>}
    </div>
  );
}

/** Carregando: o círculo e o texto. O texto é obrigatório: é o que o leitor de tela fala. */
export function Carregando({ children = "Carregando" }: { children?: ReactNode }) {
  return (
    <span className="ds-carregando" role="status">
      <span className="ds-giro" aria-hidden="true" />
      <span>{children}</span>
    </span>
  );
}

/** Esqueleto: o lugar do conteúdo enquanto ele chega. Some para o leitor de tela. */
export function Esqueleto({
  largura = "100%",
  altura = "1em",
  forma = "linha",
}: {
  largura?: string;
  altura?: string;
  forma?: "linha" | "circulo";
}) {
  return (
    <span
      className="ds-esqueleto"
      data-forma={forma === "circulo" ? "circulo" : undefined}
      style={{ width: largura, height: altura }}
      aria-hidden="true"
    />
  );
}
