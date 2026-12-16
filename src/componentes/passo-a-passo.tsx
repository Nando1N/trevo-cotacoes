"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";
import { Icone } from "./icones";

/**
 * Formulário comprido em passos, só no celular (o CSS esconde os passos de fora abaixo de 760 px).
 * No computador tudo aparece junto, e os botões de passo somem.
 *
 * Cada passo é um bloco com um título. "Continuar" só avança com os campos do passo certos.
 * Se o navegador ou o servidor apontar um campo de outro passo, o formulário volta para ele.
 */
export function PassoAPasso({ passos }: { passos: { titulo: string; conteudo: ReactNode }[] }) {
  const [atual, setAtual] = useState(0);
  const caixa = useRef<HTMLDivElement>(null);
  const tratando = useRef(false);

  const emPassos = () => window.matchMedia("(max-width: 760px)").matches;
  const blocoDe = (el: Element) => Number(el.closest<HTMLElement>("[data-bloco]")?.dataset.bloco ?? -1);

  function ir(n: number, depois?: () => void) {
    setAtual(n);
    requestAnimationFrame(() => {
      caixa.current?.scrollIntoView({ block: "start", behavior: "smooth" });
      if (depois) depois();
      else caixa.current?.querySelector<HTMLElement>(`[data-bloco="${n}"] h2`)?.focus();
    });
  }

  function continuar() {
    const campos = caixa.current?.querySelectorAll<HTMLInputElement>(
      `[data-bloco="${atual}"] input, [data-bloco="${atual}"] select, [data-bloco="${atual}"] textarea`,
    );
    for (const c of campos ?? []) if (!c.checkValidity()) return c.reportValidity();
    ir(atual + 1);
  }

  // O servidor marca o campo errado com aria-invalid: se ele está noutro passo, volta para lá.
  useEffect(() => {
    const vigia = new MutationObserver((mudancas) => {
      for (const m of mudancas) {
        const el = m.target as HTMLElement;
        if (el.getAttribute("aria-invalid") !== "true") continue;
        const n = blocoDe(el);
        if (n >= 0) {
          setAtual(n);
          requestAnimationFrame(() => el.focus());
        }
      }
    });
    if (caixa.current) vigia.observe(caixa.current, { attributes: true, attributeFilter: ["aria-invalid"], subtree: true });
    return () => vigia.disconnect();
  }, []);

  return (
    <div
      ref={caixa}
      className="passo-a-passo"
      data-atual={atual}
      data-fim={atual === passos.length - 1}
      // O navegador barrou um campo escondido noutro passo: mostra o passo e o aviso.
      onInvalidCapture={(e) => {
        // Um envio dispara um aviso por campo: vale o primeiro.
        if (tratando.current || !emPassos()) return;
        tratando.current = true;
        setTimeout(() => (tratando.current = false));
        const el = e.target as HTMLInputElement;
        const n = blocoDe(el);
        if (n >= 0 && n !== atual) ir(n, () => el.reportValidity());
      }}
    >
      <ol className="passos-indicador" aria-label={`Passo ${atual + 1} de ${passos.length}`}>
        {passos.map((p, i) => (
          <li key={p.titulo} aria-current={i === atual ? "step" : undefined} className={i < atual ? "feito" : ""}>
            <span aria-hidden="true">{i < atual ? <Icone nome="check" tamanho={14} /> : i + 1}</span>
            {p.titulo}
          </li>
        ))}
      </ol>
      {passos.map((p, i) => (
        <div key={p.titulo} data-bloco={i} className={`bloco-do-passo ${i === atual ? "atual" : ""}`}>
          {p.conteudo}
          <div className="passos-botoes">
            {i > 0 && (
              <button type="button" className="botao claro" onClick={() => ir(i - 1)}>
                Voltar
              </button>
            )}
            {i < passos.length - 1 && (
              <button type="button" className="botao" onClick={continuar}>
                Continuar
              </button>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
