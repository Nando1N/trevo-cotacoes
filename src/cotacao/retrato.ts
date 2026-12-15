import type { Tables } from "@/banco/tipos";
import type { ResultadoForaDaTabela, ResultadoOk } from "@/motor/tipos";

/** R26: tudo o que a cotação precisa para ser lida daqui a um ano, sem consultar mais nada. */
export type Retrato = {
  cliente: { nome: string; celular?: string; email?: string | null };
  veiculo: {
    placa: string | null;
    tipo: string;
    marca: string;
    modelo: string;
    ano_modelo: number | null;
    valor_fipe_centavos: number;
    uf: string | null;
  };
  vendedor: { nome: string; whatsapp: string };
  cotado_por: string;
  base: { id: string; nome: string };
  data: string;
  resultado: ResultadoOk | ResultadoForaDaTabela;
};

export type Escolhas = {
  data: string;
  plano: string | null;
  adicionais: Record<string, string[]>;
  adesoes: Record<string, number>;
  cupom_pct: number | null;
};

export const planoEscolhido = (r: Retrato) =>
  r.resultado.status === "ok" ? r.resultado.planos.find((p) => p.selecionado) : undefined;

type NegociacaoCompleta = Tables<"negociacoes"> & {
  perfis: { nome: string; whatsapp: string };
  bases: { nome: string };
};

export const montarRetrato = (
  n: NegociacaoCompleta,
  cotadoPor: string,
  data: string,
  resultado: Retrato["resultado"],
): Retrato => ({
  cliente: { nome: n.cliente_nome, celular: n.cliente_celular, email: n.cliente_email },
  veiculo: {
    placa: n.placa,
    tipo: n.tipo,
    marca: n.marca,
    modelo: n.modelo,
    ano_modelo: n.ano_modelo,
    valor_fipe_centavos: n.valor_fipe_centavos,
    uf: n.uf,
  },
  vendedor: { nome: n.perfis.nome, whatsapp: n.perfis.whatsapp },
  cotado_por: cotadoPor,
  base: { id: n.base_id, nome: n.bases.nome },
  data,
  resultado,
});
