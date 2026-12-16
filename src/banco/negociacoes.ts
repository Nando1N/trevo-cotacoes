import "server-only";
import { planoEscolhido, type Retrato } from "@/cotacao/retrato";
import { proximoPasso } from "@/cotacao/proximo-passo";
import { situacaoDaProposta } from "@/cotacao/situacao";
import { hojeNoBrasil } from "@/motor/datas";
import { bancoDoUsuario } from "./servidor";

export const LIMITE = 300;

/** As negociações que a pessoa pode ver, com a última cotação já resumida. */
export async function listarNegociacoes(filtro: { abertas?: boolean } = {}) {
  const banco = await bancoDoUsuario();
  let consulta = banco
    .from("negociacoes")
    .select(
      "id, etapa, motivo_perda, cliente_nome, cliente_celular, marca, modelo, ano_modelo, placa, atualizada_em, perfis!negociacoes_vendedor_id_fkey(nome), cotacoes(status, valida_ate, retrato, proposta_situacao(*))",
    )
    .order("atualizada_em", { ascending: false })
    .limit(LIMITE)
    .order("numero", { referencedTable: "cotacoes", ascending: false })
    .limit(1, { referencedTable: "cotacoes" });
  if (filtro.abertas) consulta = consulta.not("etapa", "in", "(venda,perdida)");
  const { data, error } = await consulta;
  if (error) throw new Error("As negociações não puderam ser lidas.");
  const hoje = hojeNoBrasil();
  return data.map(({ cotacoes: [c], perfis, ...n }) => {
    const plano = c && planoEscolhido(c.retrato as unknown as Retrato);
    return {
      ...n,
      vendedor: perfis.nome,
      mensalidade: plano?.mensalidade_final_centavos ?? null,
      situacao: c ? situacaoDaProposta(c.status, c.valida_ate, c.proposta_situacao) : null,
      passo: proximoPasso(
        n.etapa,
        c
          ? {
              status: c.status,
              valida_ate: c.valida_ate,
              enviada_em: c.proposta_situacao?.enviada_em ?? null,
              primeiro_acesso_em: c.proposta_situacao?.primeiro_acesso_em ?? null,
            }
          : null,
        hoje,
      ),
    };
  });
}

export type NegociacaoResumida = Awaited<ReturnType<typeof listarNegociacoes>>[number];
