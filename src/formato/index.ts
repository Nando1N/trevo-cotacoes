const moeda = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
export const reais = (centavos: number) => moeda.format(centavos / 100);

/** "1.234,5" → 123450. Devolve null quando não dá para entender. */
export function centavosDe(texto: string): number | null {
  const limpo = texto.replace(/[^\d,.]/g, "").replace(/\./g, "").replace(",", ".");
  if (!/^\d+(\.\d{1,2})?$/.test(limpo)) return null;
  const [inteiro, quebrado = ""] = limpo.split(".");
  return Number(inteiro) * 100 + Number(quebrado.padEnd(2, "0"));
}

/** 2026-12-14 → 14/12/2026, sem passar por fuso. */
export const dia = (data: string) => data.slice(0, 10).split("-").reverse().join("/");

export const diaEHora = (instante: string) =>
  new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short", timeZone: "America/Sao_Paulo" }).format(
    new Date(instante),
  );

export const soDigitos = (texto: string) => texto.replace(/\D/g, "");

export function celular(digitos: string) {
  const m = digitos.match(/^(\d{2})(\d{4,5})(\d{4})$/);
  return m ? `(${m[1]}) ${m[2]}-${m[3]}` : digitos;
}

export const numeroDaCotacao = (n: number) => String(n).padStart(6, "0");

export const percentual = (bps: number) => `${(bps / 100).toLocaleString("pt-BR")}%`;

export const linkDoWhatsapp = (digitos: string, texto: string) =>
  `https://wa.me/55${digitos}?text=${encodeURIComponent(texto)}`;

export const ESTADOS: Record<string, string> = {
  AC: "Acre", AL: "Alagoas", AP: "Amapá", AM: "Amazonas", BA: "Bahia", CE: "Ceará", DF: "Distrito Federal",
  ES: "Espírito Santo", GO: "Goiás", MA: "Maranhão", MT: "Mato Grosso", MS: "Mato Grosso do Sul",
  MG: "Minas Gerais", PA: "Pará", PB: "Paraíba", PR: "Paraná", PE: "Pernambuco", PI: "Piauí",
  RJ: "Rio de Janeiro", RN: "Rio Grande do Norte", RS: "Rio Grande do Sul", RO: "Rondônia", RR: "Roraima",
  SC: "Santa Catarina", SP: "São Paulo", SE: "Sergipe", TO: "Tocantins",
};

export const TIPOS: Record<string, string> = { carro: "Carro", moto: "Moto", caminhao: "Caminhão" };

export const ETAPAS = [
  { id: "novo_lead", nome: "Novo lead" },
  { id: "cotacao", nome: "Cotação" },
  { id: "em_negociacao", nome: "Em negociação" },
  { id: "venda", nome: "Venda" },
  { id: "perdida", nome: "Perdida" },
] as const;
export type Etapa = (typeof ETAPAS)[number]["id"];
export const nomeDaEtapa = (id: string) => ETAPAS.find((e) => e.id === id)?.nome ?? id;
