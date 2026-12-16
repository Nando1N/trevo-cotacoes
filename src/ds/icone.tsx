import { Icone as IconeBase, type NomeDoIcone as NomeBase } from "@/componentes/icones";

/**
 * Os ícones do sistema (src/componentes/icones.tsx) mais os que o Design System precisa,
 * no mesmo desenho: grade de 24 px, traço de 1,8, pontas redondas. Sempre decorativos.
 */
const EXTRAS = {
  fechar: <path d="M6 6l12 12M18 6 6 18" />,
  info: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5M12 8h.01" />
    </>
  ),
  "seta-baixo": <path d="m6 9 6 6 6-6" />,
  "seta-direita": <path d="m9 6 6 6-6 6" />,
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  "mais-opcoes": <path d="M6 12h.01M12 12h.01M18 12h.01" strokeWidth="2.6" />,
  lixeira: <path d="M4.5 7h15M9.5 7V5a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v2M6.5 7l.8 12a1.5 1.5 0 0 0 1.5 1.4h6.4a1.5 1.5 0 0 0 1.5-1.4l.8-12" />,
  copiar: (
    <>
      <rect x="8.5" y="8.5" width="11" height="11" rx="2" />
      <path d="M15.5 8.5V6a1.5 1.5 0 0 0-1.5-1.5H6A1.5 1.5 0 0 0 4.5 6v8A1.5 1.5 0 0 0 6 15.5h2.5" />
    </>
  ),
  "sobe": <path d="m7 14 5-5 5 5" />,
  "desce": <path d="m7 10 5 5 5-5" />,
  telefone: <path d="M8.2 4.5H5.6A1.6 1.6 0 0 0 4 6.2C4.4 13.6 10.4 19.6 17.8 20a1.6 1.6 0 0 0 1.7-1.6v-2.6l-3.6-1.5-1.8 1.8a11 11 0 0 1-4.7-4.7l1.8-1.8z" />,
  envelope: (
    <>
      <rect x="3.5" y="5.5" width="17" height="13" rx="2" />
      <path d="m4 7 8 6 8-6" />
    </>
  ),
  editar: <path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16zM13.5 6.5l4 4" />,
  placa: (
    <>
      <rect x="2.5" y="6.5" width="19" height="11" rx="2" />
      <path d="M6.5 10.5h4M6.5 13.5h7M16.5 10.5h1" />
    </>
  ),
};

export type NomeDoIcone = NomeBase | keyof typeof EXTRAS;

export function Icone({ nome, tamanho = 20, className = "" }: { nome: NomeDoIcone; tamanho?: number; className?: string }) {
  if (!(nome in EXTRAS)) return <IconeBase nome={nome as NomeBase} tamanho={tamanho} className={className} />;
  return (
    <svg
      className={`icone ${className}`}
      width={tamanho}
      height={tamanho}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {EXTRAS[nome as keyof typeof EXTRAS]}
    </svg>
  );
}
