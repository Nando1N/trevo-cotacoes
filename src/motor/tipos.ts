/** Dinheiro é sempre inteiro, em centavos. Datas são AAAA-MM-DD. */

export type TipoVeiculo = "carro" | "moto" | "caminhao";

export type Regional = { id: string; nome: string; ufs: string[] };
export type Base = { id: string; nome: string; regionais: string[] };
export type Categoria = { id: string; nome: string; tipo_veiculo: TipoVeiculo; desempate: number };
export type Servico = { id: string; nome: string };
export type Adicional = { id: string; nome: string; preco_centavos: number; conflita_com: string[] };

export type Composicao = {
  servicos: { servico: string; detalhe?: string | null }[];
  adicionais: { adicional: string; preco_centavos: number }[];
};

export type Plano = {
  id: string;
  nome: string;
  descricao: string | null;
  ordem: number;
  regionais: string[];
  composicao: Record<string, Composicao>;
};

export type ParticipacaoDaFaixa =
  | { tipo: "fixa"; centavos: number }
  | { tipo: "percentual"; bps: number };

export type Faixa = {
  categoria: string;
  fipe_de_centavos: number;
  fipe_ate_centavos: number;
  adesao_centavos: number | null;
  participacao: ParticipacaoDaFaixa;
  cobra_rastreador: boolean;
  mensalidades: Record<string, number>;
};

export type Tabela = {
  id: string;
  nome: string;
  regional: string;
  vigente_de: string;
  vigente_ate: string | null;
  adesao_padrao_centavos: number;
  lista_de_veiculos: string;
  faixas: Faixa[];
};

export type MarcaDaLista = {
  marca: string;
  ano_minimo: number | null;
  familias: string[];
  versoes: string[];
};

/** Por categoria, as marcas que ela cobre. */
export type ListaDeVeiculos = Record<string, MarcaDaLista[]>;

export type DadosDoMotor = {
  regionais: Regional[];
  bases: Base[];
  categorias: Categoria[];
  servicos: Servico[];
  adicionais: Adicional[];
  planos: Plano[];
  tabelas: Tabela[];
  listas_de_veiculos: Record<string, ListaDeVeiculos>;
};

export type EntradaDaCotacao = {
  data: string;
  base: string;
  uf?: string | null;
  tipo: TipoVeiculo;
  marca: string;
  modelo: string;
  ano_modelo?: number | null;
  valor_fipe_centavos: number;
  plano?: string | null;
  adicionais?: Record<string, string[]> | null;
  adesoes?: Record<string, number> | null;
  cupom_pct?: number | null;
};

export type CodigoDeErro =
  | "entrada_invalida"
  | "base_inexistente"
  | "uf_obrigatoria"
  | "uf_sem_regional"
  | "regional_fora_da_base"
  | "sem_tabela_vigente"
  | "sem_plano_na_faixa"
  | "plano_indisponivel"
  | "adicionais_conflitantes";

export type MotivoForaDaTabela = "nao_coberto" | "ano_nao_coberto" | "sem_faixa" | "acima_do_teto";

export type ResultadoErro = { status: "erro"; codigo: CodigoDeErro; mensagem: string };

type Referencia = { id: string; nome: string };

export type ResultadoForaDaTabela = {
  status: "fora_da_tabela";
  regional: Referencia;
  tabela: Referencia;
  categoria: Referencia | null;
  motivo: MotivoForaDaTabela;
  mensagem: string;
  teto_centavos: number | null;
  cobre_desde: number | null;
};

export type AdicionalCotado = {
  id: string;
  nome: string;
  preco_centavos: number;
  marcado: boolean;
};

export type PlanoCotado = {
  id: string;
  nome: string;
  descricao: string | null;
  selecionado: boolean;
  servicos: string[];
  adicionais: AdicionalCotado[];
  mensalidade_original_centavos: number;
  adicionais_centavos: number;
  cupom_pct: number | null;
  desconto_centavos: number;
  mensalidade_final_centavos: number;
  adesao_original_centavos: number;
  adesao_final_centavos: number;
};

export type ResultadoOk = {
  status: "ok";
  regional: Referencia;
  tabela: Referencia;
  categoria: Referencia;
  faixa: { de_centavos: number; ate_centavos: number };
  participacao: { tipo: "fixa" | "percentual"; bps: number | null; valor_centavos: number };
  cobra_rastreador: boolean;
  adesao_original_centavos: number;
  adesao_final_centavos: number;
  cupom_pct: number | null;
  planos: PlanoCotado[];
  valida_ate: string;
};

export type ResultadoDaCotacao = ResultadoErro | ResultadoForaDaTabela | ResultadoOk;
