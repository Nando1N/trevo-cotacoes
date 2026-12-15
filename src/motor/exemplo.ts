import type { DadosDoMotor, EntradaDaCotacao, Faixa } from "./tipos";

/** Operação inventada, com preços redondos, para os testes rodarem sem as tabelas reais. */

const faixa = (f: Partial<Faixa> & Pick<Faixa, "categoria" | "mensalidades">): Faixa => ({
  fipe_de_centavos: 0,
  fipe_ate_centavos: 5_000_000,
  adesao_centavos: null,
  participacao: { tipo: "fixa", centavos: 150_000 },
  cobra_rastreador: false,
  ...f,
});

export const dadosDeExemplo = (): DadosDoMotor => ({
  regionais: [
    { id: "sul", nome: "Sul", ufs: ["PR", "SC"] },
    { id: "sudeste", nome: "Sudeste", ufs: ["SP"] },
    { id: "norte", nome: "Norte", ufs: ["PA"] },
  ],
  bases: [
    { id: "duas", nome: "Duas", regionais: ["sul", "sudeste"] },
    { id: "so_sul", nome: "Só Sul", regionais: ["sul"] },
    { id: "norte", nome: "Norte", regionais: ["norte"] },
  ],
  categorias: [
    { id: "carro", nome: "Carro", tipo_veiculo: "carro", desempate: 4 },
    { id: "importado", nome: "Importado", tipo_veiculo: "carro", desempate: 3 },
    { id: "caminhonete_especial", nome: "Caminhonete", tipo_veiculo: "carro", desempate: 1 },
    { id: "van", nome: "Van", tipo_veiculo: "carro", desempate: 2 },
    { id: "caminhao", nome: "Caminhão", tipo_veiculo: "caminhao", desempate: 1 },
    { id: "moto", nome: "Motocicleta", tipo_veiculo: "moto", desempate: 1 },
  ],
  servicos: [
    { id: "guincho", nome: "Guincho" },
    { id: "colisao", nome: "Colisão" },
  ],
  adicionais: [
    { id: "vidros", nome: "Vidros", preco_centavos: 9_999, conflita_com: [] },
    { id: "reserva_15", nome: "Reserva 15", preco_centavos: 5_000, conflita_com: ["reserva_30"] },
    { id: "reserva_30", nome: "Reserva 30", preco_centavos: 9_000, conflita_com: [] },
    { id: "app", nome: "App", preco_centavos: 0, conflita_com: [] },
  ],
  planos: [
    {
      id: "completo",
      nome: "Completo",
      descricao: null,
      ordem: 20,
      regionais: ["sul", "sudeste"],
      composicao: {
        sul: { servicos: [{ servico: "colisao" }], adicionais: [{ adicional: "vidros", preco_centavos: 7_000 }] },
        sudeste: { servicos: [{ servico: "colisao" }], adicionais: [] },
      },
    },
    {
      id: "basico",
      nome: "Básico",
      descricao: "O simples",
      ordem: 10,
      regionais: ["sul"],
      composicao: {
        sul: {
          servicos: [{ servico: "guincho", detalhe: "200km" }, { servico: "colisao" }],
          adicionais: [
            { adicional: "vidros", preco_centavos: 6_000 },
            { adicional: "reserva_15", preco_centavos: 5_000 },
            { adicional: "reserva_30", preco_centavos: 9_000 },
          ],
        },
      },
    },
  ],
  tabelas: [
    {
      id: "sul-antiga",
      nome: "Sul antiga",
      regional: "sul",
      vigente_de: "2026-01-01",
      vigente_ate: "2026-06-30",
      adesao_padrao_centavos: 10_000,
      lista_de_veiculos: "antiga",
      faixas: [faixa({ categoria: "carro", mensalidades: { basico: 9_000 } })],
    },
    {
      id: "sul-atual",
      nome: "Sul atual",
      regional: "sul",
      vigente_de: "2026-07-01",
      vigente_ate: null,
      adesao_padrao_centavos: 20_000,
      lista_de_veiculos: "atual",
      faixas: [
        faixa({ categoria: "carro", mensalidades: { completo: 20_000, basico: 10_000 } }),
        faixa({
          categoria: "carro",
          fipe_de_centavos: 5_000_001,
          fipe_ate_centavos: 10_000_000,
          adesao_centavos: 0,
          participacao: { tipo: "percentual", bps: 700 },
          cobra_rastreador: true,
          mensalidades: { completo: 26_467, basico: 10_010 },
        }),
        faixa({ categoria: "importado", mensalidades: {} }),
        faixa({ categoria: "caminhonete_especial", mensalidades: { completo: 30_000 } }),
      ],
    },
    {
      id: "sudeste-atual",
      nome: "Sudeste atual",
      regional: "sudeste",
      vigente_de: "2026-07-01",
      vigente_ate: null,
      adesao_padrao_centavos: 20_000,
      lista_de_veiculos: "atual",
      faixas: [faixa({ categoria: "carro", mensalidades: { completo: 21_000, basico: 11_000 } })],
    },
  ],
  listas_de_veiculos: {
    antiga: { carro: [{ marca: "Fiat", ano_minimo: null, familias: ["UNO"], versoes: [] }] },
    atual: {
      carro: [
        { marca: "FIAT", ano_minimo: 1995, familias: ["PALIO", "TORO"], versoes: ["STRADA EXATA 1.4"] },
        { marca: "CITROËN", ano_minimo: null, familias: ["C3"], versoes: [] },
      ],
      importado: [{ marca: "FIAT", ano_minimo: null, familias: ["500", "TORO"], versoes: [] }],
      caminhonete_especial: [
        { marca: "FIAT", ano_minimo: null, familias: ["STRADA", "TORO", "PALIO WEEKEND"], versoes: [] },
      ],
      van: [{ marca: "FIAT", ano_minimo: null, familias: ["DUCATO"], versoes: [] }],
      moto: [{ marca: "HONDA", ano_minimo: null, familias: [], versoes: ["CG 160"] }],
    },
  },
});

export const entradaDeExemplo: EntradaDaCotacao = {
  data: "2026-12-14",
  base: "duas",
  uf: "PR",
  tipo: "carro",
  marca: "Fiat",
  modelo: "Palio 1.0",
  ano_modelo: 2010,
  valor_fipe_centavos: 3_000_000,
};
