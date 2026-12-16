"use client";

import type { ComponentProps } from "react";
import { mascaraAno, mascaraCelular, mascaraPlaca } from "@/formato";

const MASCARAS = {
  celular: {
    formatar: mascaraCelular,
    attrs: { inputMode: "tel", placeholder: "(11) 98765-4321", pattern: String.raw`\(\d{2}\) \d{4,5}-\d{4}`, title: "Celular com DDD, como (11) 98765-4321." },
  },
  placa: {
    formatar: mascaraPlaca,
    attrs: { placeholder: "ABC-1D23", pattern: String.raw`[A-Z]{3}-\d[A-Z0-9]\d{2}`, title: "Placa antiga (ABC-1234) ou Mercosul (ABC-1D23).", autoCapitalize: "characters" },
  },
  ano: {
    formatar: mascaraAno,
    attrs: { inputMode: "numeric", maxLength: 4, placeholder: "2018", pattern: String.raw`(19|20)\d{2}`, title: "Ano com quatro números, como 2018." },
  },
} as const;

/** Campo que formata enquanto se digita. O servidor confere de novo: a máscara só ajuda quem digita. */
export function CampoComMascara({
  mascara,
  defaultValue,
  ...resto
}: { mascara: keyof typeof MASCARAS; defaultValue?: string | null } & Omit<ComponentProps<"input">, "defaultValue">) {
  const m = MASCARAS[mascara];
  return (
    <input
      {...m.attrs}
      autoComplete="off"
      spellCheck={false}
      {...resto}
      defaultValue={defaultValue ? m.formatar(defaultValue) : ""}
      onInput={(e) => {
        const campo = e.currentTarget;
        campo.value = m.formatar(campo.value);
        campo.removeAttribute("aria-invalid");
      }}
    />
  );
}
