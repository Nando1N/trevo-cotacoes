import { dia, diaEHora } from "@/formato";
import { hojeNoBrasil } from "@/motor/datas";

type Situacao = { enviada_em: string | null; primeiro_acesso_em: string | null; acessos: number } | null;

/** O que o vendedor precisa saber da proposta em poucas palavras. */
export function situacaoDaProposta(
  status: string,
  validaAte: string | null,
  s: Situacao,
): { nome: string; cor: string; detalhe: string } {
  if (status !== "ok") return { nome: "Fora da tabela", cor: "alerta", detalhe: "" };
  if (validaAte && validaAte < hojeNoBrasil()) {
    return { nome: "Vencida", cor: "vermelha", detalhe: `Valia até ${dia(validaAte)}` };
  }
  if (s?.primeiro_acesso_em) {
    const visitas = `${s.acessos} ${s.acessos === 1 ? "acesso" : "acessos"}`;
    return { nome: "Link aberto", cor: "verde", detalhe: `Primeiro acesso em ${diaEHora(s.primeiro_acesso_em)}, ${visitas}` };
  }
  if (s?.enviada_em) return { nome: "Enviada", cor: "clara", detalhe: `Enviada em ${diaEHora(s.enviada_em)}` };
  return { nome: "Não enviada", cor: "", detalhe: "" };
}
