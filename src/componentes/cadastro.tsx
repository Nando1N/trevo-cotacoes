import type { ReactNode } from "react";

/** Uma linha da configuração: mostra o resumo e abre o formulário ao tocar. */
export function Cadastro({
  titulo,
  resumo,
  etiqueta,
  novo = false,
  aberto = false,
  children,
}: {
  titulo: ReactNode;
  resumo?: ReactNode;
  etiqueta?: ReactNode;
  novo?: boolean;
  aberto?: boolean;
  children: ReactNode;
}) {
  return (
    <details className={`cadastro ${novo ? "novo" : ""}`} open={aberto}>
      <summary>
        <span>
          <b>{titulo}</b>
          {resumo && <small>{resumo}</small>}
        </span>
        {etiqueta}
      </summary>
      <div className="cadastro-corpo">{children}</div>
    </details>
  );
}

export function TopoDaConfiguracao({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <div className="cabecalho">
      <div>
        <h1>{titulo}</h1>
        <p>{children}</p>
      </div>
    </div>
  );
}

/** Caixas de marcar com o mesmo nome de campo. */
export function Marcar({
  nome,
  rotulo,
  opcoes,
  marcadas = [],
  descricao,
  emGrade,
}: {
  nome: string;
  rotulo: string;
  /** Frase de apoio embaixo do título do grupo. */
  descricao?: string;
  /** Opções em grade, cada uma num quadro que fica verde ao marcar. */
  emGrade?: boolean;
  opcoes: { id: string; nome: string; detalhe?: string }[];
  marcadas?: string[];
}) {
  return (
    <fieldset className={emGrade ? "caixas em-grade" : "caixas"}>
      <legend>{rotulo}</legend>
      {descricao && <p className="suave">{descricao}</p>}
      {opcoes.map((o) => (
        <label className="marcar" key={o.id}>
          <input type="checkbox" name={nome} value={o.id} defaultChecked={marcadas.includes(o.id)} />
          <span>
            {o.nome}
            {o.detalhe && <small className="suave"> ({o.detalhe})</small>}
          </span>
        </label>
      ))}
    </fieldset>
  );
}
