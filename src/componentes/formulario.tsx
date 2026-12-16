"use client";

import { startTransition, useActionState, useEffect, useId, useRef, useState, type ReactNode } from "react";
import { centavosDe, mascaraDinheiro } from "@/formato";

/** O que a ação do servidor responde. `campo` é o name do campo errado: a tela marca e leva o cursor até ele. */
export type Retorno = { erro?: string; ok?: string; campo?: string } | null;

/** O campo que a pessoa vê: o próprio, ou o visível ao lado quando o name está num campo escondido. */
function campoVisivel(form: HTMLFormElement, nome: string) {
  const achado = form.elements.namedItem(nome);
  const el = achado instanceof RadioNodeList ? (achado[0] as Element) : achado;
  if (!(el instanceof HTMLElement)) return null;
  if (el instanceof HTMLInputElement && el.type === "hidden") {
    return el.closest(".campo, .busca, .dinheiro")?.querySelector<HTMLElement>("input:not([type=hidden]), select, textarea") ?? null;
  }
  return el;
}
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
  const form = useRef<HTMLFormElement>(null);
  const idDoErro = useId();
  useEffect(() => {
    if (!retorno?.campo || !form.current) return;
    const el = campoVisivel(form.current, retorno.campo);
    if (!el) return;
    el.setAttribute("aria-invalid", "true");
    el.setAttribute("aria-describedby", idDoErro);
    el.focus();
    el.scrollIntoView({ block: "center", behavior: "smooth" });
  }, [retorno, idDoErro]);
  const concluir = useRef(aoConcluir);
  useEffect(() => {
    concluir.current = aoConcluir;
  });
  useEffect(() => {
    if (retorno?.ok) concluir.current?.();
  }, [retorno]);

  return (
    <form
      ref={form}
      // Mexeu no campo marcado, a marca de erro sai.
      onInput={(e) => {
        const alvo = e.target as HTMLElement;
        alvo.closest(".campo")?.querySelectorAll("[aria-invalid]").forEach((x) => x.removeAttribute("aria-invalid"));
      }}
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
        <p className="recado erro" role="alert" id={idDoErro}>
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
          const limpo = mascaraDinheiro(e.target.value);
          setTexto(limpo);
          const novo = limpo.trim() ? centavosDe(limpo) : null;
          setCentavos(novo);
          aoMudar?.(novo);
        }}
        onBlur={() => setTexto(escrever(centavos))}
      />
      {nome && <input type="hidden" name={nome} value={centavos ?? ""} />}
    </span>
  );
}
