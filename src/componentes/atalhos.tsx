"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { Icone } from "./icones";

/** O menu pede a lista de atalhos por este evento: a janela mora fora do menu, que some no celular. */
export const ABRIR_ATALHOS = "trevo:atalhos";

const IR: Record<string, string> = {
  n: "/negociacoes/nova",
  i: "/",
  f: "/negociacoes",
  h: "/cotacoes",
};

const LISTA: [string[], string][] = [
  [["N"], "Nova negociação"],
  [["/"], "Buscar cotação por cliente ou número"],
  [["I"], "Ir para o Início"],
  [["F"], "Ir para o Funil"],
  [["H"], "Ir para o Histórico e propostas"],
  [["Ctrl", "Enter"], "Salvar o formulário em que você está"],
  [["Esc"], "Fechar a lista de sugestões ou esta janela"],
  [["?"], "Abrir esta lista"],
];

/**
 * Atalhos de teclado da área logada. As letras só valem fora dos campos, para não atrapalhar
 * quem digita. Ctrl+Enter vale dentro do campo e só salva quando o formulário tem um botão de
 * enviar, para nunca apertar "Excluir" por engano.
 */
export function Atalhos() {
  const router = useRouter();
  const janela = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const abrir = () => janela.current?.showModal();

    function tecla(e: KeyboardEvent) {
      if (e.defaultPrevented || e.repeat || janela.current?.open) return;
      const alvo = e.target instanceof HTMLElement ? e.target : null;

      if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
        const formulario = alvo?.closest("form");
        const enviar = formulario
          ? [
              ...formulario.querySelectorAll<HTMLButtonElement>(
                "button:not([type='button']):not([type='reset'])",
              ),
            ].filter((b) => !b.disabled)
          : [];
        if (formulario && enviar.length === 1) {
          e.preventDefault();
          formulario.requestSubmit(enviar[0]);
        }
        return;
      }

      if (alvo?.closest("input, textarea, select, [contenteditable='true']"))
        return;

      // "?" e "/" podem vir com Shift ou AltGr, conforme o teclado. As letras, só sozinhas.
      const letra = e.key.toLowerCase();
      if (e.key === "?") {
        e.preventDefault();
        abrir();
      } else if (e.key === "/") {
        e.preventDefault();
        const busca = document.querySelector<HTMLInputElement>(
          "[role='search'] input",
        );
        if (busca) busca.focus();
        else router.push("/cotacoes?foco=busca");
      } else if (IR[letra] && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        router.push(IR[letra]);
      }
    }

    window.addEventListener("keydown", tecla);
    window.addEventListener(ABRIR_ATALHOS, abrir);
    return () => {
      window.removeEventListener("keydown", tecla);
      window.removeEventListener(ABRIR_ATALHOS, abrir);
    };
  }, [router]);

  return (
    <dialog
      ref={janela}
      className="janela-atalhos"
      aria-labelledby="titulo-atalhos"
      onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
    >
      {/* O clique fora deste bloco (no fundo escuro) fecha a janela. */}
      <div className="janela-corpo">
        <div className="janela-topo">
          <h2 id="titulo-atalhos">
            <Icone nome="teclado" />
            Atalhos do teclado
          </h2>
          <form method="dialog">
            <button className="botao claro pequeno">Fechar</button>
          </form>
        </div>
        <dl>
          {LISTA.map(([teclas, oQueFaz]) => (
            <div key={oQueFaz}>
              <dt>
                {teclas.map((t, i) => (
                  <span key={t}>
                    {i > 0 && " + "}
                    <kbd>{t}</kbd>
                  </span>
                ))}
              </dt>
              <dd>{oQueFaz}</dd>
            </div>
          ))}
        </dl>
        <p className="suave">As letras não valem enquanto você digita num campo.</p>
      </div>
    </dialog>
  );
}
