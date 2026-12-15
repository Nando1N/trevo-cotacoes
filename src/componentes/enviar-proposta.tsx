"use client";

import { useState, useTransition } from "react";
import { marcarEnviada } from "@/app/(sistema)/negociacoes/acoes";
import { linkDoWhatsapp } from "@/formato";

export function EnviarProposta({
  cotacao,
  token,
  celular,
  mensagem,
  enviada,
}: {
  cotacao: string;
  token: string;
  celular: string;
  mensagem: string;
  enviada: boolean;
}) {
  const [recado, setRecado] = useState("");
  const [ocupado, executar] = useTransition();
  const endereco = () => `${location.origin}/p/${token}`;

  const marcar = () =>
    executar(async () => {
      const r = await marcarEnviada(cotacao);
      setRecado(r?.erro ?? r?.ok ?? "");
    });

  async function copiar() {
    try {
      await navigator.clipboard.writeText(endereco());
      setRecado("Link copiado.");
    } catch {
      setRecado(`Copie o link: ${endereco()}`);
    }
  }

  return (
    <div className="enviar">
      <div className="acoes">
        <button
          type="button"
          className="botao"
          onClick={() => {
            window.open(linkDoWhatsapp(celular, `${mensagem}\n${endereco()}`), "_blank", "noopener");
            if (!enviada) marcar();
          }}
        >
          {enviada ? "Enviar de novo no WhatsApp" : "Enviar no WhatsApp"}
        </button>
        <a className="botao claro" href={`/p/${token}`} target="_blank">
          Ver proposta
        </a>
        <button type="button" className="botao claro" onClick={copiar}>
          Copiar link
        </button>
      </div>
      {!enviada && (
        <button type="button" className="texto-botao" disabled={ocupado} onClick={marcar}>
          Já enviei de outro jeito
        </button>
      )}
      {recado && (
        <p className="recado ok" role="status">
          {recado}
        </p>
      )}
    </div>
  );
}
