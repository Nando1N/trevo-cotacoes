"use client";

import { startTransition, useActionState, useEffect, useId, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { Icone, type NomeDoIcone } from "@/ds/icone";
import { centavosDe, mascaraDinheiro } from "@/formato";
import "@/estilos/telas/campos.css";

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

export const AVISO_AO_SAIR = "Você mudou campos e não salvou. Sair e perder as alterações?";

/**
 * Enquanto `sujo` diz sim, segura quem sai da página: o navegador pergunta ao fechar ou recarregar,
 * e um clique num link do sistema pede confirmação. Os links de dentro do formulário (o Cancelar) saem direto.
 */
function useAvisarAoSair(sujo: { current: boolean }, form: { current: HTMLFormElement | null }, ligado: boolean) {
  useEffect(() => {
    if (!ligado) return;
    const aoFechar = (e: BeforeUnloadEvent) => {
      if (!sujo.current) return;
      e.preventDefault();
      e.returnValue = "";
    };
    // Na captura do documento, antes do Link do Next: se a pessoa desistir, a navegação nem começa.
    const aoClicar = (e: MouseEvent) => {
      if (!sujo.current || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = (e.target as Element | null)?.closest?.("a[href]");
      if (!(link instanceof HTMLAnchorElement) || link.target === "_blank" || link.hasAttribute("download")) return;
      if (form.current?.contains(link)) return;
      const destino = new URL(link.href, location.href);
      if (destino.origin !== location.origin) return;
      if (destino.pathname === location.pathname && destino.search === location.search) return;
      if (window.confirm(AVISO_AO_SAIR)) {
        sujo.current = false;
        return;
      }
      e.preventDefault();
      e.stopPropagation();
    };
    window.addEventListener("beforeunload", aoFechar);
    document.addEventListener("click", aoClicar, true);
    return () => {
      window.removeEventListener("beforeunload", aoFechar);
      document.removeEventListener("click", aoClicar, true);
    };
  }, [ligado, sujo, form]);
}

/** Formulário ligado a uma ação do servidor, com o resultado dito na tela. */
export function Formulario({
  acao,
  children,
  botao = "Salvar",
  classe = "",
  confirmar,
  aoConcluir,
  variante = "",
  cancelar,
  avisarAoSair = Boolean(cancelar),
}: {
  acao: Acao;
  children?: ReactNode;
  botao?: ReactNode;
  classe?: string;
  confirmar?: string;
  aoConcluir?: () => void;
  variante?: string;
  /** Endereço para onde o Cancelar leva, ou "desfazer" para voltar os campos ao que estava salvo. Sem ele, não há Cancelar. */
  cancelar?: string;
  /** Pergunta antes de sair com campos mudados e não salvos. Ligado sempre que há Cancelar. */
  avisarAoSair?: boolean;
}) {
  const [retorno, enviar, enviando] = useActionState(acao, null);
  const [pedindo, setPedindo] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  const idDoErro = useId();
  const sujo = useRef(false);
  useAvisarAoSair(sujo, form, avisarAoSair);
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
    // Deu erro: os campos continuam mudados e não salvos.
    if (retorno?.erro) sujo.current = true;
  }, [retorno]);

  return (
    <form
      ref={form}
      // Mexeu no campo marcado, a marca de erro sai.
      onInput={(e) => {
        sujo.current = true;
        const alvo = e.target as HTMLElement;
        alvo.closest(".campo")?.querySelectorAll("[aria-invalid]").forEach((x) => x.removeAttribute("aria-invalid"));
      }}
      onReset={() => {
        sujo.current = false;
      }}
      // onSubmit em vez de action: o React limparia os campos depois de um erro.
      onSubmit={(e) => {
        e.preventDefault();
        const dados = new FormData(e.currentTarget);
        if (confirmar && !pedindo) return setPedindo(true);
        setPedindo(false);
        sujo.current = false;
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
          {cancelar === "desfazer" ? (
            <button type="reset" className="botao claro">
              Cancelar
            </button>
          ) : (
            cancelar && (
              <Link className="botao claro" href={cancelar}>
                Cancelar
              </Link>
            )
          )}
          {/* Desligado enquanto envia: dois cliques não criam duas negociações. */}
          <button className={`botao ${variante}`} disabled={enviando} aria-busy={enviando || undefined}>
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
  obrigatorio,
  icone,
}: {
  rotulo: string;
  dica?: ReactNode;
  children: ReactNode;
  classe?: string;
  /** Mostra um * discreto. Quem usa leitor de tela ouve o "obrigatório" do próprio campo (required). */
  obrigatorio?: boolean;
  /** Ícone dentro do campo, à esquerda. Só enfeita. */
  icone?: NomeDoIcone;
}) {
  return (
    <label className={`campo ${classe}`}>
      <span>
        {rotulo}
        {obrigatorio && (
          <i className="obrigatorio" aria-hidden="true">
            {" "}
            *
          </i>
        )}
      </span>
      {icone ? (
        <span className="com-icone">
          <Icone nome={icone} tamanho={18} />
          {children}
        </span>
      ) : (
        children
      )}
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
