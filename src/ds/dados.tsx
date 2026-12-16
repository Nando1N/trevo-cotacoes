import type { HTMLAttributes, ReactNode } from "react";
import { Icone, type NomeDoIcone } from "./icone";

export type Tom = "neutro" | "primario" | "sucesso" | "atencao" | "perigo" | "info";

/**
 * Cartão: só quando agrupa algo que se lê junto (um plano, um resumo). Lista e formulário
 * não precisam de cartão: use espaço e divisória. `compacto` diminui o respiro.
 */
export function Cartao({
  compacto,
  as: Tag = "section",
  className = "",
  ...resto
}: HTMLAttributes<HTMLElement> & { compacto?: boolean; as?: "section" | "article" | "div" }) {
  return <Tag {...resto} className={`ds-cartao ${className}`.trim()} data-respiro={compacto ? "compacto" : undefined} />;
}

/** Números do topo de uma tela. Um <dl>: o rótulo é o dt e o valor, o dd. */
export function Metricas({ children }: { children: ReactNode }) {
  return <dl className="ds-metricas">{children}</dl>;
}

export function Metrica({
  rotulo,
  valor,
  variacao,
  tom = "neutro",
}: {
  rotulo: string;
  valor: ReactNode;
  variacao?: string;
  tom?: "sucesso" | "perigo" | "neutro";
}) {
  return (
    <div className="ds-metrica">
      <dt>{rotulo}</dt>
      <dd>{valor}</dd>
      {variacao && (
        <dd className="ds-variacao" data-tom={tom}>
          {tom === "sucesso" && <Icone nome="sobe" tamanho={16} />}
          {tom === "perigo" && <Icone nome="desce" tamanho={16} />}
          {variacao}
        </dd>
      )}
    </div>
  );
}

/** Selo: uma palavra de situação. `destaque` é o âmbar da marca (só o que pede atenção agora). */
export function Selo({ tom = "neutro", children }: { tom?: Tom | "destaque"; children: ReactNode }) {
  return (
    <span className="ds-selo" data-tom={tom}>
      {children}
    </span>
  );
}

/** Situação: ponto colorido e texto. O texto diz tudo; a cor só reforça. */
export function Situacao({ tom = "neutro", pulsar, children }: { tom?: Tom; pulsar?: boolean; children: ReactNode }) {
  return (
    <span className="ds-situacao" data-tom={tom} data-pulsar={pulsar || undefined}>
      {children}
    </span>
  );
}

export type Coluna<T> = {
  titulo: string;
  valor: (linha: T) => ReactNode;
  /** Número: alinha à direita, com algarismos de largura igual. */
  numero?: boolean;
};

/** Tabela. Abaixo de 768 px de largura disponível, cada linha vira uma ficha com rótulos. */
export function Tabela<T>({
  legenda,
  colunas,
  linhas,
  chave,
}: {
  legenda?: string;
  colunas: Coluna<T>[];
  linhas: T[];
  chave: (linha: T) => string;
}) {
  return (
    <div className="ds-tabela-moldura">
      <table className="ds-tabela">
        {legenda && <caption className="so-leitor">{legenda}</caption>}
        <thead>
          <tr>
            {colunas.map((c) => (
              <th key={c.titulo} scope="col" data-num={c.numero || undefined}>
                {c.titulo}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {linhas.map((l) => (
            <tr key={chave(l)}>
              {colunas.map((c, i) => (
                <td key={c.titulo} data-num={c.numero || undefined} data-rotulo={i === 0 ? undefined : c.titulo}>
                  {c.valor(l)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Estado vazio: diz o que falta e oferece o próximo passo. */
export function Vazio({
  icone = "documento",
  titulo,
  children,
  acao,
}: {
  icone?: NomeDoIcone;
  titulo: string;
  children?: ReactNode;
  acao?: ReactNode;
}) {
  return (
    <div className="ds-vazio">
      <span className="ds-vazio-icone">
        <Icone nome={icone} tamanho={22} />
      </span>
      <h3 className="ds-h3">{titulo}</h3>
      {children && <p>{children}</p>}
      {acao && <div className="ds-acoes">{acao}</div>}
    </div>
  );
}

/** Avatar com as iniciais. Decorativo quando o nome aparece ao lado. */
export function Avatar({ nome, tamanho = "md" }: { nome: string; tamanho?: "sm" | "md" | "lg" }) {
  const partes = nome.trim().split(/\s+/);
  const iniciais = (partes[0]?.[0] ?? "") + (partes.length > 1 ? partes[partes.length - 1][0] : "");
  return (
    <span className="ds-avatar" data-tamanho={tamanho} aria-hidden="true">
      {iniciais.toUpperCase()}
    </span>
  );
}
