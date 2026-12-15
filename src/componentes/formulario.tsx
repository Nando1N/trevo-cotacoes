"use client";

import { startTransition, useActionState, useEffect, useRef, useState, type ReactNode } from "react";
import { centavosDe } from "@/formato";

export type Retorno = { erro?: string; ok?: string } | null;
export type Acao = (anterior: Retorno, dados: FormData) => Promise<Retorno>;

/** Formulário ligado a uma ação do servidor, com o resultado dito na tela. */
export function Formulario({
  acao,
  children,
  botao = "Salvar",
  classe = "",
  confirmar,
  aoConcluir,
  variante = "",
}: {
  acao: Acao;
  children?: ReactNode;
  botao?: ReactNode;
  classe?: string;
  confirmar?: string;
  aoConcluir?: () => void;
  variante?: string;
}) {
  const [retorno, enviar, enviando] = useActionState(acao, null);
  const [pedindo, setPedindo] = useState(false);
  const concluir = useRef(aoConcluir);
  useEffect(() => {
    concluir.current = aoConcluir;
  });
  useEffect(() => {
    if (retorno?.ok) concluir.current?.();
  }, [retorno]);

  return (
    <form
      // onSubmit em vez de action: o React limparia os campos depois de um erro.
      onSubmit={(e) => {
        e.preventDefault();
        const dados = new FormData(e.currentTarget);
        if (confirmar && !pedindo) return setPedindo(true);
        setPedindo(false);
        startTransition(() => enviar(dados));
      }}
      className={`formulario ${classe}`}
    >
      {children}
      {retorno?.erro && (
        <p className="recado erro" role="alert">
          {retorno.erro}
        </p>
      )}
      {retorno?.ok && (
        <p className="recado ok" role="status">
          {retorno.ok}
        </p>
      )}
      {pedindo ? (
        <div className="acoes confirmacao" role="alertdialog" aria-label={confirmar}>
          <span>{confirmar}</span>
          <button className={`botao ${variante}`} disabled={enviando}>
            Confirmar
          </button>
          <button type="button" className="botao claro" onClick={() => setPedindo(false)}>
            Voltar
          </button>
        </div>
      ) : (
        <div className="acoes">
          <button className={`botao ${variante}`} disabled={enviando}>
            {enviando ? "Um instante…" : botao}
          </button>
        </div>
      )}
    </form>
  );
}

export function Campo({
  rotulo,
  dica,
  children,
  classe = "",
}: {
  rotulo: string;
  dica?: ReactNode;
  children: ReactNode;
  classe?: string;
}) {
  return (
    <label className={`campo ${classe}`}>
      <span>{rotulo}</span>
      {children}
      {dica && <small>{dica}</small>}
    </label>
  );
}

const escrever = (centavos: number | null | undefined) =>
  centavos == null ? "" : (centavos / 100).toLocaleString("pt-BR", { minimumFractionDigits: 2 });

/** Campo em reais que entrega centavos inteiros. */
export function Dinheiro({
  valor,
  aoMudar,
  nome,
  ...resto
}: {
  valor: number | null;
  aoMudar?: (centavos: number | null) => void;
  nome?: string;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  id?: string;
  "aria-label"?: string;
}) {
  const [texto, setTexto] = useState(escrever(valor));
  const [centavos, setCentavos] = useState(valor);
  // Quando o valor muda por fora (busca FIPE, troca de plano), o texto acompanha.
  if (valor !== centavos && aoMudar) {
    setCentavos(valor);
    setTexto(escrever(valor));
  }
  return (
    <span className="dinheiro">
      <i>R$</i>
      <input
        {...resto}
        inputMode="decimal"
        autoComplete="off"
        value={texto}
        onChange={(e) => {
          setTexto(e.target.value);
          const novo = e.target.value.trim() ? centavosDe(e.target.value) : null;
          setCentavos(novo);
          aoMudar?.(novo);
        }}
        onBlur={() => setTexto(escrever(centavos))}
      />
      {nome && <input type="hidden" name={nome} value={centavos ?? ""} />}
    </span>
  );
}
