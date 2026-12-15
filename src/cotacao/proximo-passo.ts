import { dia } from "@/formato";
import { somarDias } from "@/motor/datas";

export type UltimaCotacao = {
  status: string;
  valida_ate: string | null;
  enviada_em: string | null;
  primeiro_acesso_em: string | null;
} | null;

export type Passo = { ordem: number; acao: string; porque: string };

const diaNoBrasil = (instante: string) =>
  new Date(instante).toLocaleDateString("en-CA", { timeZone: "America/Sao_Paulo" });

/** O que fazer com esta negociação agora. Nada, se ela terminou ou se é a vez do cliente. Ordem 1 vem primeiro. */
export function proximoPasso(etapa: string, c: UltimaCotacao, hoje: string): Passo | null {
  if (etapa === "venda" || etapa === "perdida") return null;
  if (!c) return { ordem: 6, acao: "Cotar", porque: "Ainda sem cotação" };
  if (c.status !== "ok" || !c.valida_ate) {
    return { ordem: 7, acao: "Dar um retorno", porque: "O veículo ficou fora da tabela" };
  }
  if (c.valida_ate < hoje) return { ordem: 5, acao: "Cotar de novo", porque: `A proposta venceu em ${dia(c.valida_ate)}` };
  if (!c.enviada_em && !c.primeiro_acesso_em) {
    return { ordem: 3, acao: "Enviar a proposta", porque: "Está pronta e ainda não foi enviada" };
  }
  if (c.valida_ate <= somarDias(hoje, 1)) {
    return { ordem: 1, acao: "Fechar a venda", porque: `A proposta vence ${c.valida_ate === hoje ? "hoje" : "amanhã"}` };
  }
  if (c.primeiro_acesso_em) {
    const quando = diaNoBrasil(c.primeiro_acesso_em);
    return { ordem: 2, acao: "Chamar o cliente", porque: `O link foi aberto ${quando === hoje ? "hoje" : `em ${dia(quando)}`}` };
  }
  const enviada = diaNoBrasil(c.enviada_em!);
  if (enviada <= somarDias(hoje, -2)) {
    return { ordem: 4, acao: "Confirmar se chegou", porque: `Enviada em ${dia(enviada)} e o link não foi aberto` };
  }
  return null;
}
