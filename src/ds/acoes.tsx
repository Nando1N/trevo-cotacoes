import Link from "next/link";
import type { ButtonHTMLAttributes, ComponentProps, ReactNode, Ref } from "react";
import { Icone, type NomeDoIcone } from "./icone";

type Variante = "primario" | "secundario" | "terciario" | "perigo";
type Tamanho = "sm" | "md" | "lg";

type Comum = {
  variante?: Variante;
  tamanho?: Tamanho;
  icone?: NomeDoIcone;
  /** Mostra o círculo girando, guarda a largura e bloqueia o clique. */
  carregando?: boolean;
  larguraCheia?: boolean;
  children: ReactNode;
};

const tamanhoDoIcone = (t: Tamanho) => (t === "sm" ? 16 : t === "lg" ? 20 : 18);

/**
 * Botão. Primário: a ação principal da tela (uma só). Secundário: ações de apoio.
 * Terciário: ações leves, dentro de listas. Perigo: o que apaga ou não tem volta.
 * Com `href`, vira link com cara de botão (navegação); sem `href`, é <button>.
 */
export function Botao({
  variante = "primario",
  tamanho = "md",
  icone,
  carregando,
  larguraCheia,
  children,
  href,
  ...resto
}: Comum & ButtonHTMLAttributes<HTMLButtonElement> & { href?: string }) {
  const atributos = {
    className: `ds-botao ${resto.className ?? ""}`.trim(),
    "data-variante": variante,
    "data-tamanho": tamanho,
    "data-largura": larguraCheia ? "cheia" : undefined,
  };
  const miolo = (
    <>
      {carregando && <span className="ds-giro" aria-hidden="true" />}
      {icone && <Icone nome={icone} tamanho={tamanhoDoIcone(tamanho)} />}
      <span>{children}</span>
    </>
  );
  if (href) return <Link href={href} {...atributos}>{miolo}</Link>;
  return (
    <button
      type="button"
      {...resto}
      {...atributos}
      disabled={resto.disabled || carregando}
      aria-busy={carregando || undefined}
    >
      {miolo}
    </button>
  );
}

/** Botão só com ícone. O `rotulo` é obrigatório: é o que o leitor de tela fala e a dica mostra. */
export function BotaoIcone({
  icone,
  rotulo,
  variante = "terciario",
  tamanho = "md",
  ...resto
}: { icone: NomeDoIcone; rotulo: string; variante?: Variante; tamanho?: Exclude<Tamanho, "lg">; ref?: Ref<HTMLButtonElement> } & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      {...resto}
      className={`ds-botao ds-botao-icone ${resto.className ?? ""}`.trim()}
      data-variante={variante}
      data-tamanho={tamanho}
      aria-label={rotulo}
      title={rotulo}
    >
      <Icone nome={icone} tamanho={tamanho === "sm" ? 16 : 20} />
    </button>
  );
}

/** Link de texto. Sublinhado leve: não depende só da cor para se distinguir (WCAG 1.4.1). */
export function LinkTexto({ className = "", ...resto }: ComponentProps<typeof Link>) {
  return <Link {...resto} className={`ds-link ${className}`.trim()} />;
}

export function Acoes({ children }: { children: ReactNode }) {
  return <div className="ds-acoes">{children}</div>;
}
