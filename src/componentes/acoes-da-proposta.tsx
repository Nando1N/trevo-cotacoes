"use client";

import { useEffect, useRef } from "react";
import { registrarAcesso } from "@/app/p/[token]/acoes";
import { Icone } from "./icones";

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
      <Icone nome="baixar" />
      Salvar em PDF
    </button>
  );
}

/** O PDF leva todos os serviços: antes de imprimir, abre as listas que estavam fechadas e depois fecha de novo. */
export function AbrirAoImprimir() {
  useEffect(() => {
    let abertas: HTMLDetailsElement[] = [];
    const antes = () => {
      abertas = [...document.querySelectorAll<HTMLDetailsElement>("details:not([open])")];
      abertas.forEach((d) => (d.open = true));
    };
    const depois = () => abertas.forEach((d) => (d.open = false));
    window.addEventListener("beforeprint", antes);
    window.addEventListener("afterprint", depois);
    return () => {
      window.removeEventListener("beforeprint", antes);
      window.removeEventListener("afterprint", depois);
    };
  }, []);
  return null;
}
