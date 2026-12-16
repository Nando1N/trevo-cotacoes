"use client";

import {
  Children,
  cloneElement,
  isValidElement,
  useId,
  type InputHTMLAttributes,
  type ReactElement,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from "react";
import { Icone } from "./icone";

type ControleProps = { id?: string; "aria-describedby"?: string; "aria-invalid"?: boolean };

/**
 * Campo: rótulo, controle, ajuda e erro, ligados por id e aria-describedby.
 * O controle vem como filho: <Campo rotulo="Nome"><Entrada name="nome" /></Campo>.
 */
export function Campo({
  rotulo,
  ajuda,
  erro,
  opcional,
  children,
}: {
  rotulo: string;
  ajuda?: ReactNode;
  erro?: string;
  opcional?: boolean;
  children: ReactElement<ControleProps>;
}) {
  const base = useId();
  const id = children.props.id ?? `${base}-campo`;
  const idAjuda = ajuda ? `${base}-ajuda` : undefined;
  const idErro = erro ? `${base}-erro` : undefined;
  const descricao = [idErro, idAjuda, children.props["aria-describedby"]].filter(Boolean).join(" ") || undefined;
  const controle = Children.only(children);
  return (
    <div className="ds-campo">
      <label className="ds-campo-rotulo" htmlFor={id}>
        {rotulo}
        {opcional && <span className="ds-opcional"> (opcional)</span>}
      </label>
      {isValidElement(controle) &&
        cloneElement(controle, { id, "aria-describedby": descricao, "aria-invalid": erro ? true : undefined })}
      {erro && (
        <p className="ds-campo-erro" id={idErro}>
          <Icone nome="alerta" tamanho={16} />
          {erro}
        </p>
      )}
      {ajuda && (
        <p className="ds-campo-ajuda" id={idAjuda}>
          {ajuda}
        </p>
      )}
    </div>
  );
}

/** Campo de texto. Com `prefixo` ("R$") ou `icone`, o valor começa depois deles. */
export function Entrada({
  prefixo,
  numerico,
  className = "",
  ...resto
}: InputHTMLAttributes<HTMLInputElement> & { prefixo?: string; numerico?: boolean }) {
  const entrada = (
    <input
      {...resto}
      className={`ds-entrada ${className}`.trim()}
      data-num={numerico || undefined}
      inputMode={resto.inputMode ?? (numerico ? "decimal" : undefined)}
    />
  );
  if (!prefixo) return entrada;
  return (
    <span className="ds-entrada-com">
      <span className="ds-entrada-prefixo" aria-hidden="true">
        {prefixo}
      </span>
      {entrada}
    </span>
  );
}

export function Selecao({ className = "", children, ...resto }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <span className="ds-selecao">
      <select {...resto} className={`ds-entrada ${className}`.trim()}>
        {children}
      </select>
    </span>
  );
}

export function AreaDeTexto({ className = "", ...resto }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea {...resto} className={`ds-entrada ${className}`.trim()} />;
}

/** Busca: campo do tipo search, com a lupa. O `rotulo` vira o nome acessível. */
export function Busca({ rotulo, ...resto }: InputHTMLAttributes<HTMLInputElement> & { rotulo: string }) {
  return (
    <span className="ds-entrada-com">
      <Icone nome="busca" tamanho={18} />
      <input type="search" aria-label={rotulo} placeholder={rotulo} {...resto} className="ds-entrada" />
    </span>
  );
}

/** Data: o seletor nativo do aparelho (calendário no celular, teclado no computador), no tema certo. */
export function Data(props: InputHTMLAttributes<HTMLInputElement>) {
  return <input type="date" {...props} className="ds-entrada" data-num />;
}

type Escolha = InputHTMLAttributes<HTMLInputElement> & { rotulo: ReactNode; descricao?: ReactNode };

function CaixaDeEscolha({ tipo, classe, rotulo, descricao, ...resto }: Escolha & { tipo: string; classe: string }) {
  return (
    <label className="ds-escolha">
      <input type={tipo} className={classe} {...resto} />
      <span>
        {rotulo}
        {descricao && <small>{descricao}</small>}
      </span>
    </label>
  );
}

export const CaixaDeMarcar = (p: Escolha) => <CaixaDeEscolha tipo="checkbox" classe="ds-marcar" {...p} />;
export const OpcaoUnica = (p: Escolha) => <CaixaDeEscolha tipo="radio" classe="ds-radio" {...p} />;
/** Interruptor: liga e desliga na hora, sem botão de salvar. role="switch" para o leitor de tela. */
export const Interruptor = (p: Escolha) => <CaixaDeEscolha tipo="checkbox" classe="ds-interruptor" role="switch" {...p} />;

/** Grupo de opções com legenda (fieldset). */
export function Grupo({ legenda, children }: { legenda: string; children: ReactNode }) {
  return (
    <fieldset className="ds-grupo">
      <legend>{legenda}</legend>
      {children}
    </fieldset>
  );
}

/**
 * Segmentos: escolher uma entre poucas opções com botões lado a lado (cupom, tipo de veículo).
 * É um grupo de rádios: setas do teclado trocam a opção.
 */
export function Segmentos({
  nome,
  legenda,
  opcoes,
  valor,
  aoMudar,
}: {
  nome: string;
  legenda: string;
  opcoes: { valor: string; rotulo: ReactNode }[];
  valor?: string;
  aoMudar?: (v: string) => void;
}) {
  return (
    <fieldset className="ds-grupo">
      <legend>{legenda}</legend>
      <div className="ds-segmentos">
        {opcoes.map((o) => (
          <label key={o.valor}>
            <input
              type="radio"
              name={nome}
              value={o.valor}
              checked={valor === undefined ? undefined : valor === o.valor}
              defaultChecked={valor === undefined ? o === opcoes[0] : undefined}
              onChange={() => aoMudar?.(o.valor)}
            />
            {o.rotulo}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
