"use client";

import Link from "next/link";
import { startTransition, useOptimistic, useState } from "react";
import { mudarEtapa } from "@/app/(sistema)/negociacoes/acoes";
import type { NegociacaoResumida } from "@/banco/negociacoes";
import { ETAPAS, reais } from "@/formato";
import { MudarEtapa } from "./mudar-etapa";

export function Funil({
  negociacoes,
  mostrarVendedor,
}: {
  negociacoes: NegociacaoResumida[];
  mostrarVendedor: boolean;
}) {
  const [cartoes, mover] = useOptimistic(negociacoes, (atuais, m: { id: string; etapa: string }) =>
    atuais.map((n) => (n.id === m.id ? { ...n, etapa: m.etapa } : n)),
  );
  // No celular aparece uma etapa por vez, começando pela primeira que tem alguém.
  const [visivel, setVisivel] = useState<string>(
    () => ETAPAS.find((e) => negociacoes.some((n) => n.etapa === e.id))?.id ?? "novo_lead",
  );
  const [levando, setLevando] = useState<string | null>(null);
  const [sobre, setSobre] = useState<string | null>(null);
  const [perdendo, setPerdendo] = useState<string | null>(null);
  const [erro, setErro] = useState("");

  function soltar(etapa: string) {
    const n = cartoes.find((c) => c.id === levando);
    setSobre(null);
    setLevando(null);
    if (!n || n.etapa === etapa) return;
    // Perda pede motivo: o cartão fica onde está e pergunta.
    if (etapa === "perdida") return setPerdendo(n.id);
    startTransition(async () => {
      mover({ id: n.id, etapa });
      const r = await mudarEtapa(n.id, etapa);
      setErro(r?.erro ?? "");
    });
  }

  return (
    <>
      {erro && (
        <p className="recado erro" role="alert">
          {erro}
        </p>
      )}
      <div className="funil-etapas" role="group" aria-label="Etapa mostrada">
        {ETAPAS.map((e) => (
          <button key={e.id} type="button" aria-pressed={visivel === e.id} onClick={() => setVisivel(e.id)}>
            {e.nome} <b>{cartoes.filter((n) => n.etapa === e.id).length}</b>
          </button>
        ))}
      </div>
      <div className="funil">
        {ETAPAS.map((e) => {
          const daqui = cartoes.filter((n) => n.etapa === e.id);
          return (
            <section
              key={e.id}
              aria-label={e.nome}
              className={`coluna ${visivel === e.id ? "visivel" : ""} ${sobre === e.id ? "sobre" : ""}`}
              onDragOver={(ev) => {
                if (!levando) return;
                ev.preventDefault();
                setSobre(e.id);
              }}
              onDragLeave={(ev) => {
                if (!ev.currentTarget.contains(ev.relatedTarget as Node | null)) setSobre(null);
              }}
              onDrop={(ev) => {
                ev.preventDefault();
                soltar(e.id);
              }}
            >
              <h2>
                {e.nome} <span>{daqui.length}</span>
              </h2>
              {daqui.map((n) => (
                <article
                  key={n.id}
                  className={`ficha-funil ${levando === n.id ? "levando" : ""}`}
                  draggable
                  onDragStart={(ev) => {
                    ev.dataTransfer.effectAllowed = "move";
                    ev.dataTransfer.setData("text/plain", n.id);
                    setLevando(n.id);
                  }}
                  onDragEnd={() => {
                    setLevando(null);
                    setSobre(null);
                  }}
                >
                  <h3>
                    <Link href={`/negociacoes/${n.id}`} draggable={false}>
                      {n.cliente_nome}
                    </Link>
                  </h3>
                  <p className="suave">
                    {n.marca} {n.modelo}
                  </p>
                  {n.mensalidade !== null && (
                    <p>
                      <b className="numeros">{reais(n.mensalidade)}</b> por mês
                    </p>
                  )}
                  {n.passo && <p className="passo">{n.passo.acao}</p>}
                  {n.motivo_perda && <p className="suave">{n.motivo_perda}</p>}
                  {mostrarVendedor && <small className="suave">{n.vendedor}</small>}
                  <MudarEtapa
                    key={perdendo === n.id ? "perdendo" : "normal"}
                    id={n.id}
                    etapa={n.etapa}
                    nome={n.cliente_nome}
                    perguntarMotivo={perdendo === n.id}
                  />
                </article>
              ))}
              {!daqui.length && <p className="coluna-vazia">Ninguém nesta etapa</p>}
            </section>
          );
        })}
      </div>
    </>
  );
}
