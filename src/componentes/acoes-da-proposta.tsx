"use client";

import { useEffect, useRef } from "react";
import { registrarAcesso } from "@/app/p/[token]/acoes";

/** Roda no navegador: a prévia que o WhatsApp monta do link não conta como acesso. */
export function AoAbrir({ token }: { token: string }) {
  const feito = useRef(false);
  useEffect(() => {
    if (feito.current) return;
    feito.current = true;
    registrarAcesso(token).catch(() => {});
  }, [token]);
  return null;
}

export function SalvarPdf() {
  return (
    <button type="button" className="botao claro" onClick={() => window.print()}>
      Salvar em PDF
    </button>
  );
}
