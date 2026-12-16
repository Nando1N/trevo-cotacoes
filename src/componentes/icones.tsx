import type { ReactNode } from "react";

/**
 * Ícones de traço, desenhados aqui, na grade de 24 px: um só peso de linha em todo o app.
 * São decorativos (aria-hidden): o texto ao lado é quem diz o que é.
 */
const TRACOS = {
  carro: (
    <>
      <path d="M5 16.5h14M3.5 13.5 5.4 8.3A2 2 0 0 1 7.3 7h9.4a2 2 0 0 1 1.9 1.3l1.9 5.2" />
      <path d="M3.5 13.5h17v4a1 1 0 0 1-1 1h-1.5a1 1 0 0 1-1-1v-1M3.5 13.5v4a1 1 0 0 0 1 1H6a1 1 0 0 0 1-1v-1" />
      <path d="M7 13.5h.01M17 13.5h.01" />
    </>
  ),
  moto: (
    <>
      <circle cx="5.5" cy="16.5" r="3" />
      <circle cx="18.5" cy="16.5" r="3" />
      <path d="M5.5 16.5 9 10h5l4.5 6.5M14 10l-1.5-3.5H10M9 10l2.5 6.5h4" />
    </>
  ),
  caminhao: (
    <>
      <path d="M2.5 6.5h11v9.5h-11zM13.5 10h4l3 3.2V16h-7" />
      <circle cx="6.5" cy="17.5" r="1.8" />
      <circle cx="17" cy="17.5" r="1.8" />
    </>
  ),
  local: (
    <>
      <path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11Z" />
      <circle cx="12" cy="10" r="2.4" />
    </>
  ),
  calendario: (
    <>
      <rect x="3.5" y="5" width="17" height="15.5" rx="2" />
      <path d="M3.5 10h17M8 3v4M16 3v4" />
    </>
  ),
  escudo: (
    <>
      <path d="M12 21s7.5-3.2 7.5-9.5V5.5L12 3 4.5 5.5v6C4.5 17.8 12 21 12 21Z" />
      <path d="m8.8 12 2.2 2.2 4.3-4.4" />
    </>
  ),
  check: <path d="m5 12.5 4.2 4.2L19 7" />,
  estrela: <path d="m12 3.5 2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9L12 3.5Z" />,
  conversa: (
    <>
      <path d="M20.5 11.6a8.5 8.5 0 0 1-12.4 7.5L3.5 20.5l1.4-4.4a8.5 8.5 0 1 1 15.6-4.5Z" />
      <path d="M9 9.2c0 3 2.4 5.6 5.6 5.8l1.1-1.4-1.9-1-.9.7a4 4 0 0 1-2.3-2.3l.7-.9-1-1.9L9 9.2Z" />
    </>
  ),
  baixar: <path d="M12 4v11m0 0-4.5-4.5M12 15l4.5-4.5M4.5 19.5h15" />,
  documento: (
    <>
      <path d="M14 3.5H7a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8.5Z" />
      <path d="M14 3.5v5h5M8.5 13h7M8.5 16.5h4.5" />
    </>
  ),
  dinheiro: (
    <>
      <rect x="2.5" y="6" width="19" height="12" rx="2" />
      <circle cx="12" cy="12" r="2.6" />
      <path d="M6 9.5v5M18 9.5v5" />
    </>
  ),
  radar: (
    <>
      <circle cx="12" cy="12" r="2" />
      <path d="M7.8 16.2a6 6 0 0 1 0-8.4M16.2 7.8a6 6 0 0 1 0 8.4M5 19a10 10 0 0 1 0-14M19 5a10 10 0 0 1 0 14" />
    </>
  ),
  relogio: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 2" />
    </>
  ),
  pessoa: (
    <>
      <circle cx="12" cy="8" r="3.8" />
      <path d="M4.5 20.5a7.5 7.5 0 0 1 15 0" />
    </>
  ),
  mais: <path d="M12 5v14M5 12h14" />,
  seta: <path d="M5 12h14m0 0-5.5-5.5M19 12l-5.5 5.5" />,
  alerta: (
    <>
      <path d="M12 3.8 2.8 19.5h18.4L12 3.8Z" />
      <path d="M12 10v4.2M12 17h.01" />
    </>
  ),
  inicio: <path d="M3.5 11 12 4l8.5 7M6 9.5v10h12v-10M10 19.5v-5h4v5" />,
  funil: <path d="M3.5 5h17l-6.5 7.6v5.9l-4 2v-7.9L3.5 5Z" />,
  lista: <path d="M8.5 6.5h12M8.5 12h12M8.5 17.5h12M4 6.5h.01M4 12h.01M4 17.5h.01" />,
  engrenagem: (
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.5 5.5l1.7 1.7M16.8 16.8l1.7 1.7M5.5 18.5l1.7-1.7M16.8 7.2l1.7-1.7" />
    </>
  ),
  sair: <path d="M14.5 4.5h4a1.5 1.5 0 0 1 1.5 1.5v12a1.5 1.5 0 0 1-1.5 1.5h-4M9.5 16.5 5 12l4.5-4.5M5 12h10.5" />,
  sol: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" />
    </>
  ),
  lua: <path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5Z" />,
  teclado: (
    <>
      <rect x="2.5" y="6" width="19" height="12" rx="2" />
      <path d="M6.5 10h.01M10 10h.01M14 10h.01M17.5 10h.01M8 14.5h8" />
    </>
  ),
  busca: (
    <>
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="m15.5 15.5 5 5" />
    </>
  ),
  automatico: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 3.5v17a8.5 8.5 0 0 0 0-17Z" fill="currentColor" />
    </>
  ),
  predio: (
    <>
      <path d="M4.5 20.5v-15a1 1 0 0 1 1-1h8a1 1 0 0 1 1 1v15M14.5 9.5h4a1 1 0 0 1 1 1v10M3 20.5h18" />
      <path d="M8 8h3M8 11.5h3M8 15h3" />
    </>
  ),
  camadas: <path d="m12 3.5 8.5 4.5-8.5 4.5L3.5 8 12 3.5ZM3.5 12l8.5 4.5 8.5-4.5M3.5 16l8.5 4.5 8.5-4.5" />,
  tabela: (
    <>
      <rect x="3.5" y="4.5" width="17" height="15" rx="2" />
      <path d="M3.5 9.5h17M3.5 14.5h17M10 9.5v10" />
    </>
  ),
  grupo: (
    <>
      <circle cx="9" cy="8.5" r="3.2" />
      <path d="M3 19.5a6 6 0 0 1 12 0M15.5 5.6a3.2 3.2 0 0 1 0 5.8M17.5 14a6 6 0 0 1 3.5 5.5" />
    </>
  ),
  folha: <path d="M5 19c0-8 5-13.5 14.5-14.5C19 14 13.5 19 5.5 19M5 19l7-7" />,
  gota: <path d="M12 3.8c3 3.6 5.8 7 5.8 10.2a5.8 5.8 0 0 1-11.6 0C6.2 10.8 9 7.4 12 3.8Z" />,
  raio: <path d="M13 3.5 5.5 13.5H12l-1 7 7.5-10H12l1-7Z" />,
  chama: <path d="M12 20.5a6 6 0 0 0 6-6c0-3.6-2.6-5.6-4-9-1.6 2-2 3.6-2 5.3-1-.6-1.7-1.6-2-2.8C8.3 9.6 6 11.6 6 14.5a6 6 0 0 0 6 6Z" />,
  chave: (
    <>
      <circle cx="8" cy="15.5" r="4" />
      <path d="m11 12.5 8.5-8.5M16.5 7l2.5 2.5M14 9.5l2 2" />
    </>
  ),
  pneu: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <circle cx="12" cy="12" r="3.5" />
      <path d="M12 3.5v5M12 15.5v5M3.5 12h5M15.5 12h5" />
    </>
  ),
  cama: <path d="M3.5 18.5v-12M3.5 15h17v3.5M20.5 15v-3a2.5 2.5 0 0 0-2.5-2.5h-7.5V15M7 12.2h.01" />,
  vidro: (
    <>
      <path d="M4 17.5 6 7.5a1.5 1.5 0 0 1 1.5-1.2h9a1.5 1.5 0 0 1 1.5 1.2l2 10Z" />
      <path d="m9.5 9.5-2 3M13 9.5l-3.5 5" />
    </>
  ),
} satisfies Record<string, ReactNode>;

export type NomeDoIcone = keyof typeof TRACOS;

export function Icone({ nome, tamanho = 20, className = "" }: { nome: NomeDoIcone; tamanho?: number; className?: string }) {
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
      {TRACOS[nome]}
    </svg>
  );
}

/** O ícone do tipo de veículo, como a negociação guarda. */
export const iconeDoVeiculo = (tipo: string): NomeDoIcone =>
  tipo === "moto" ? "moto" : tipo === "caminhao" ? "caminhao" : "carro";

/** Um ícone para cada serviço da proposta, achado pelo nome. É só desenho: o nome continua escrito ao lado. */
const POR_SERVICO: [RegExp, NomeDoIcone][] = [
  [/^assistencia/, "relogio"],
  [/roubo|furto/, "escudo"],
  [/incendio/, "chama"],
  [/colis/, "alerta"],
  [/terceir/, "grupo"],
  [/natureza|arvore/, "folha"],
  [/enchente|alag/, "gota"],
  [/raio|eletric|bateria/, "raio"],
  [/pane seca|combust/, "gota"],
  [/guincho|reboque/, "caminhao"],
  [/carro reserva/, "carro"],
  [/vidro|para-brisa|farol|lanterna|retrovisor/, "vidro"],
  [/borracheir|pneu/, "pneu"],
  [/chaveir/, "chave"],
  [/hospedagem/, "cama"],
  [/transporte|taxi|retorno/, "local"],
  [/condutor/, "pessoa"],
  [/clube|desconto/, "estrela"],
  [/rastre/, "radar"],
];

export function iconeDoServico(nome: string): NomeDoIcone {
  const n = nome.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  return POR_SERVICO.find(([re]) => re.test(n))?.[1] ?? "check";
}
