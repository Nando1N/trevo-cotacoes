"use client";

import { useState } from "react";
import { Icone, type NomeDoIcone } from "./icones";
import type { Tema } from "./tema";

const OPCOES: [Tema, string, NomeDoIcone][] = [
  ["claro", "Claro", "sol"],
  ["escuro", "Escuro", "lua"],
  ["sistema", "Automático", "automatico"],
];

/** Guarda a escolha por um ano neste navegador e troca a cor da tela na hora. */
function aplicar(tema: Tema) {
  document.cookie = `tema=${tema}; path=/; max-age=31536000; samesite=lax`;
  document.querySelector("[data-tema]")?.setAttribute("data-tema", tema);
}

export function EscolherTema({ inicial }: { inicial: Tema }) {
  const [tema, setTema] = useState(inicial);

  function escolher(novo: Tema) {
    setTema(novo);
    aplicar(novo);
  }

  return (
    <div className="escolher-tema" role="group" aria-label="Tema da tela">
      {OPCOES.map(([valor, rotulo, icone]) => (
        <button key={valor} type="button" aria-pressed={tema === valor} onClick={() => escolher(valor)} title={rotulo}>
          <Icone nome={icone} tamanho={16} />
          <span>{rotulo}</span>
        </button>
      ))}
    </div>
  );
}
