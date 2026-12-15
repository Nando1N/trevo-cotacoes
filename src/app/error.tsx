"use client";

export default function Erro({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="aviso-inteiro">
      <h1>Algo não carregou</h1>
      <p>Pode ter sido a conexão. O que já foi salvo continua salvo.</p>
      <button className="botao" onClick={reset}>
        Tentar de novo
      </button>
    </main>
  );
}
