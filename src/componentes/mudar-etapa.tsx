"use client";

import { useState, useTransition } from "react";
import { mudarEtapa } from "@/app/(sistema)/negociacoes/acoes";
import { ETAPAS } from "@/formato";

const MOTIVOS = ["Achou caro", "Fechou com outra empresa", "Parou de responder", "Veículo sem cobertura", "Desistiu"];

/** Troca a etapa. Perdida só vale com motivo. */
export function MudarEtapa({
  id,
  etapa,
  nome,
  perguntarMotivo = false,
}: {
  id: string;
  etapa: string;
  nome: string;
  perguntarMotivo?: boolean;
}) {
  const [pedindoMotivo, setPedindoMotivo] = useState(perguntarMotivo);
  const [erro, setErro] = useState("");
  const [mudando, executar] = useTransition();

  const mudar = (nova: string, motivo?: string) =>
    executar(async () => {
      const r = await mudarEtapa(id, nova, motivo);
      setErro(r?.erro ?? "");
      if (!r?.erro) setPedindoMotivo(false);
    });

  return (
    <div className="mudar-etapa">
      <select
        aria-label={`Etapa da negociação de ${nome}`}
        value={pedindoMotivo ? "perdida" : etapa}
        disabled={mudando}
        onChange={(e) => {
          if (e.target.value === "perdida") return setPedindoMotivo(true);
          setPedindoMotivo(false);
          if (e.target.value !== etapa) mudar(e.target.value);
        }}
      >
        {ETAPAS.map((e) => (
          <option key={e.id} value={e.id}>
            {e.nome}
          </option>
        ))}
      </select>
      {pedindoMotivo && (
        <select
          aria-label="Motivo da perda"
          autoFocus
          value=""
          disabled={mudando}
          onChange={(e) => e.target.value && mudar("perdida", e.target.value)}
        >
          <option value="">Por que perdeu?</option>
          {MOTIVOS.map((m) => (
            <option key={m}>{m}</option>
          ))}
        </select>
      )}
      {erro && (
        <p className="recado erro" role="alert">
          {erro}
        </p>
      )}
    </div>
  );
}
