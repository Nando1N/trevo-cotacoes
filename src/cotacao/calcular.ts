import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database, Tables } from "@/banco/tipos";
import { cotar } from "@/motor/cotar";
import type { DadosDoMotor, EntradaDaCotacao, ResultadoDaCotacao, TipoVeiculo } from "@/motor/tipos";
import { normalizar } from "@/motor/veiculos";
import type { Escolhas } from "./retrato";

/** Lê as tabelas do banco e calcula. A prévia, a gravação e a conferência passam todas por aqui. */
export async function calcular(
  banco: SupabaseClient<Database>,
  entrada: EntradaDaCotacao,
): Promise<ResultadoDaCotacao> {
  const { data, error } = await banco.rpc("dados_do_motor", { p_marca: normalizar(String(entrada.marca ?? "")) });
  if (error) throw new Error(`Não foi possível ler as tabelas: ${error.message}`);
  return cotar(entrada, data as unknown as DadosDoMotor);
}

export const entradaDa = (n: Tables<"negociacoes">, e: Escolhas): EntradaDaCotacao => ({
  data: e.data,
  base: n.base_id,
  uf: n.uf,
  tipo: n.tipo as TipoVeiculo,
  marca: n.marca,
  modelo: n.modelo,
  ano_modelo: n.ano_modelo,
  valor_fipe_centavos: n.valor_fipe_centavos,
  plano: e.plano,
  adicionais: e.adicionais,
  adesoes: e.adesoes,
  cupom_pct: e.cupom_pct,
});
