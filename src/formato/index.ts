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

/** Formata enquanto se digita: "11987654321" → "(11) 98765-4321". Aceita o +55 colado e o fixo de 8 dígitos. */
export function mascaraCelular(texto: string) {
  let d = soDigitos(texto);
  if (d.length > 11 && d.startsWith("55")) d = d.slice(2);
  d = d.slice(0, 11);
  if (!d) return "";
  if (d.length <= 2) return `(${d}`;
  const corte = d.length === 11 ? 7 : 6;
  const [ddd, meio, fim] = [d.slice(0, 2), d.slice(2, corte), d.slice(corte)];
  return fim ? `(${ddd}) ${meio}-${fim}` : `(${ddd}) ${meio}`;
}

/** Placa antiga (ABC-1234) ou Mercosul (ABC-1D23): letra onde é letra, número onde é número. */
export function mascaraPlaca(texto: string) {
  const regra = [/[A-Z]/, /[A-Z]/, /[A-Z]/, /\d/, /[A-Z0-9]/, /\d/, /\d/];
  let placa = "";
  for (const c of texto.toUpperCase().replace(/[^A-Z0-9]/g, "")) {
    if (placa.length === regra.length) break;
    if (regra[placa.length].test(c)) placa += c;
  }
  return placa.length > 3 ? `${placa.slice(0, 3)}-${placa.slice(3)}` : placa;
}

/** Ano com quatro números, sem letra. */
export const mascaraAno = (texto: string) => soDigitos(texto).slice(0, 4);

/** Só o que um valor em reais pode ter: números, ponto e vírgula. */
export const mascaraDinheiro = (texto: string) => texto.replace(/[^\d.,]/g, "");

/** Minúsculo, sem acento e com um espaço só entre as palavras: "São  Paulo" vira "sao paulo". */
export const semAcento = (texto: string) =>
  texto
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();

/** Texto sem acento, minúsculo, letra por letra: a posição de cada letra é a mesma do original. */
const plano = (texto: string) => [...texto].map((c) => semAcento(c) || c).join("").toLowerCase();
export const palavrasDa = (busca: string) => semAcento(busca).split(" ").filter(Boolean);

/**
 * As opções que batem com o que foi digitado, sem olhar acento nem maiúscula.
 * Cada palavra vale separada e em qualquer ordem: "creta att 1.6" acha "Creta Attitude 1.6 16V".
 * Primeiro a sigla ou o nome exato, depois o que começa com a busca, depois palavra por palavra.
 */
export function filtrarOpcoes<T extends { valor: string; rotulo: string }>(opcoes: T[], digitado: string) {
  const palavras = palavrasDa(digitado);
  if (!palavras.length) return opcoes;
  const q = palavras.join(" ");
  const nota = (o: T) => {
    const r = plano(o.rotulo);
    if (semAcento(o.valor) === q || r === q) return 0;
    if (!palavras.every((p) => r.includes(p))) return 9;
    if (r.startsWith(q)) return 1;
    const inicios = r.split(/[\s/().-]+/);
    if (palavras.every((p) => inicios.some((w) => w.startsWith(p)))) return r.startsWith(palavras[0]) ? 2 : 3;
    return 4;
  };
  return opcoes
    .map((o, i) => ({ o, i, n: nota(o) }))
    .filter((x) => x.n < 9)
    .sort((a, b) => a.n - b.n || a.i - b.i)
    .map((x) => x.o);
}

/** Os pedaços do texto que batem com cada palavra da busca, para o negrito: [[início, fim], …] em ordem. */
export function trechosQueBatem(texto: string, busca: string): [number, number][] {
  const r = plano(texto);
  const trechos: [number, number][] = [];
  for (const p of palavrasDa(busca).sort((a, b) => b.length - a.length)) {
    let i = r.indexOf(p);
    while (i >= 0 && trechos.some(([a, b]) => i < b && i + p.length > a)) i = r.indexOf(p, i + 1);
    if (i >= 0) trechos.push([i, i + p.length]);
  }
  return trechos.sort((a, b) => a[0] - b[0]);
}

/** Dias de uma data AAAA-MM-DD até outra, sem passar por fuso. */
export function diasEntre(de: string, ate: string) {
  const utc = (d: string) => Date.UTC(Number(d.slice(0, 4)), Number(d.slice(5, 7)) - 1, Number(d.slice(8, 10)));
  return Math.round((utc(ate) - utc(de)) / 86_400_000);
}

/** As iniciais do nome, para o selo de quem atende: "Rafael Nogueira" → "RN". */
export const iniciais = (nome: string) =>
  nome
    .split(/\s+/)
    .filter(Boolean)
    .filter((_, i, todas) => i === 0 || i === todas.length - 1)
    .map((p) => p[0].toUpperCase())
    .join("");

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
