import type { EntradaDaCotacao, ResultadoDaCotacao } from "./tipos";

export type CasoDeConferencia = {
  id: string;
  titulo: string;
  regras: string[];
  entrada: EntradaDaCotacao;
  esperado: Record<string, unknown>;
};

/** Põe o resultado do motor no formato do "esperado" dos casos do dados.json. */
export function resumir(r: ResultadoDaCotacao): Record<string, unknown> {
  if (r.status === "erro") return { status: r.status, codigo: r.codigo };
  if (r.status === "fora_da_tabela") {
    return {
      status: r.status,
      regional: r.regional.id,
      tabela: r.tabela.id,
      categoria: r.categoria?.id ?? null,
      motivo: r.motivo,
      teto_centavos: r.teto_centavos,
      cobre_desde: r.cobre_desde,
    };
  }
  return {
    status: r.status,
    regional: r.regional.id,
    tabela: r.tabela.id,
    categoria: r.categoria.id,
    faixa: [r.faixa.de_centavos, r.faixa.ate_centavos],
    participacao: r.participacao,
    cobra_rastreador: r.cobra_rastreador,
    adesao_final_centavos: r.adesao_final_centavos,
    planos: r.planos.map((p) => ({
      plano: p.id,
      selecionado: p.selecionado,
      qtd_servicos: p.servicos.length,
      adicionais_marcados: p.adicionais.filter((a) => a.marcado).map((a) => a.id),
      mensalidade_original_centavos: p.mensalidade_original_centavos,
      adicionais_centavos: p.adicionais_centavos,
      mensalidade_final_centavos: p.mensalidade_final_centavos,
      adesao_original_centavos: p.adesao_original_centavos,
      adesao_final_centavos: p.adesao_final_centavos,
    })),
    valida_ate: r.valida_ate,
  };
}

export type Diferenca = { campo: string; esperado: unknown; obtido: unknown };

/** Compara só o que o esperado traz e diz onde está cada diferença. */
export function comparar(esperado: unknown, obtido: unknown, campo = ""): Diferenca[] {
  if (Array.isArray(esperado)) {
    if (!Array.isArray(obtido) || obtido.length !== esperado.length) return [{ campo, esperado, obtido }];
    return esperado.flatMap((e, i) => comparar(e, obtido[i], `${campo}[${i}]`));
  }
  if (esperado !== null && typeof esperado === "object") {
    if (obtido === null || typeof obtido !== "object") return [{ campo, esperado, obtido }];
    return Object.entries(esperado).flatMap(([k, v]) =>
      comparar(v, (obtido as Record<string, unknown>)[k], campo ? `${campo}.${k}` : k),
    );
  }
  return Object.is(esperado, obtido) ? [] : [{ campo, esperado, obtido }];
}
