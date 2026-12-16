"use client";

import { Marca } from "@/componentes/marca";

export default function Erro({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="aviso-inteiro">
      <span className="placa">
        <Marca tamanho={36} />
      </span>
      <h1>Algo não carregou</h1>
      <p>Pode ter sido a conexão. O que já foi salvo continua salvo.</p>
      <div className="acoes">
        <button className="botao" onClick={reset}>
          Tentar de novo
        </button>
        {/* Link comum de propósito: recarrega a página inteira, o que resolve quando o erro veio do estado da tela. */}
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a className="botao claro" href="/">
          Ir para o início
        </a>
      </div>
    </main>
  );
}
