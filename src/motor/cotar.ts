import { dataValida, somarDias } from "./datas";
import { aplicarCupom, percentualEmBps } from "./dinheiro";
import type {
  CodigoDeErro,
  DadosDoMotor,
  EntradaDaCotacao,
  Faixa,
  MotivoForaDaTabela,
  Plano,
  PlanoCotado,
  Regional,
  ResultadoDaCotacao,
  ResultadoErro,
  Tabela,
} from "./tipos";
import { acharCategoria } from "./veiculos";

export const CUPONS = [5, 10, 15];
export const DIAS_DE_VALIDADE = 7;

const TIPOS = ["carro", "moto", "caminhao"];

const erro = (codigo: CodigoDeErro, mensagem: string): ResultadoErro => ({
  status: "erro",
  codigo,
  mensagem,
});

const inteiroDeZeroPraCima = (n: unknown): n is number => Number.isSafeInteger(n) && (n as number) >= 0;

const reais = (centavos: number) =>
  (centavos / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" }).replace(/\s/g, " ");

/** Recebe a entrada e as tabelas, devolve o resultado. Não lê banco, relógio nem sessão. */
export function cotar(entrada: EntradaDaCotacao, dados: DadosDoMotor): ResultadoDaCotacao {
  const invalida = conferirEntrada(entrada);
  if (invalida) return invalida;

  const regional = acharRegional(entrada, dados);
  if ("status" in regional) return regional;

  const tabela = acharTabela(entrada.data, regional.id, dados.tabelas);
  if (!tabela) {
    return erro("sem_tabela_vigente", `Não há tabela de preços do ${regional.nome} para esta data.`);
  }

  const foraDaTabela = (
    motivo: MotivoForaDaTabela,
    mensagem: string,
    extra: { categoria?: { id: string; nome: string }; teto?: number; cobreDesde?: number } = {},
  ): ResultadoDaCotacao => ({
    status: "fora_da_tabela",
    regional: { id: regional.id, nome: regional.nome },
    tabela: { id: tabela.id, nome: tabela.nome },
    categoria: extra.categoria ? { id: extra.categoria.id, nome: extra.categoria.nome } : null,
    motivo,
    mensagem,
    teto_centavos: extra.teto ?? null,
    cobre_desde: extra.cobreDesde ?? null,
  });

  // R5: caminhão vai direto para a categoria dele, sem consultar lista.
  const achado =
    entrada.tipo === "caminhao"
      ? { categoria: dados.categorias.find((c) => c.tipo_veiculo === "caminhao"), marca: null }
      : acharCategoria(
          entrada.tipo,
          entrada.marca,
          entrada.modelo,
          dados.categorias,
          dados.listas_de_veiculos[tabela.lista_de_veiculos] ?? {},
        );
  const categoria = achado?.categoria;
  if (!categoria) return foraDaTabela("nao_coberto", "Sem plano disponível para esse veículo.");

  // R9
  const anoMinimo = achado.marca?.ano_minimo ?? null;
  if (anoMinimo !== null && entrada.ano_modelo != null && entrada.ano_modelo < anoMinimo) {
    return foraDaTabela("ano_nao_coberto", `Esta marca tem cobertura a partir do ano ${anoMinimo}.`, {
      categoria,
      cobreDesde: anoMinimo,
    });
  }

  // R10 e R11: o teto sai das faixas, para acompanhar a tabela quando ela é editada.
  const faixas = tabela.faixas.filter((f) => f.categoria === categoria.id);
  if (!faixas.length) {
    return foraDaTabela("sem_faixa", `A tabela atual não tem preço para ${categoria.nome}.`, { categoria });
  }
  const valor = entrada.valor_fipe_centavos;
  const teto = Math.max(...faixas.map((f) => f.fipe_ate_centavos));
  if (valor > teto) {
    return foraDaTabela("acima_do_teto", `O valor FIPE passa do teto de ${reais(teto)} para ${categoria.nome}.`, {
      categoria,
      teto,
    });
  }
  const faixa = faixas.find((f) => f.fipe_de_centavos <= valor && valor <= f.fipe_ate_centavos);
  if (!faixa) return foraDaTabela("sem_faixa", "Nenhuma faixa da tabela cobre este valor FIPE.", { categoria });

  // R12 e R13
  const planos = dados.planos
    .filter((p) => faixa.mensalidades[p.id] != null && p.regionais.includes(regional.id))
    .sort((a, b) => a.ordem - b.ordem);
  if (!planos.length) return erro("sem_plano_na_faixa", "Nenhum plano tem preço para esta faixa.");
  if (entrada.plano && !planos.some((p) => p.id === entrada.plano)) {
    return erro("plano_indisponivel", "O plano escolhido não está disponível para este veículo.");
  }

  const adesaoDeTabela = faixa.adesao_centavos ?? tabela.adesao_padrao_centavos; // R14: zero é valor, não vazio
  const cotados: PlanoCotado[] = [];
  for (const plano of planos) {
    const cotado = cotarPlano(plano, faixa, regional, adesaoDeTabela, entrada, dados);
    if ("status" in cotado) return cotado;
    cotados.push(cotado);
  }

  const { participacao } = faixa;
  return {
    status: "ok",
    regional: { id: regional.id, nome: regional.nome },
    tabela: { id: tabela.id, nome: tabela.nome },
    categoria: { id: categoria.id, nome: categoria.nome },
    faixa: { de_centavos: faixa.fipe_de_centavos, ate_centavos: faixa.fipe_ate_centavos },
    participacao:
      participacao.tipo === "fixa"
        ? { tipo: "fixa", bps: null, valor_centavos: participacao.centavos }
        : {
            tipo: "percentual",
            bps: participacao.bps,
            valor_centavos: percentualEmBps(valor, participacao.bps),
          },
    cobra_rastreador: faixa.cobra_rastreador,
    adesao_original_centavos: adesaoDeTabela,
    adesao_final_centavos: cotados.find((p) => p.selecionado)?.adesao_final_centavos ?? adesaoDeTabela, // R23
    cupom_pct: entrada.cupom_pct ?? null,
    planos: cotados,
    valida_ate: somarDias(entrada.data, DIAS_DE_VALIDADE), // R25
  };
}

const texto = (v: unknown): v is string => typeof v === "string";

function conferirEntrada(entrada: EntradaDaCotacao): ResultadoErro | null {
  if (!texto(entrada.data) || !dataValida(entrada.data)) return erro("entrada_invalida", "Informe uma data válida.");
  if (!TIPOS.includes(entrada.tipo)) return erro("entrada_invalida", "Escolha carro, moto ou caminhão.");
  // A entrada pode vir de um caso colado na Conferência: o formato também é conferido aqui.
  if (!texto(entrada.marca) || !texto(entrada.modelo)) return erro("entrada_invalida", "Informe a marca e o modelo.");
  if (entrada.uf != null && !texto(entrada.uf)) return erro("entrada_invalida", "Escolha o estado de circulação.");
  const adicionais = entrada.adicionais ?? {};
  if (typeof adicionais !== "object" || Object.values(adicionais).some((l) => !Array.isArray(l))) {
    return erro("entrada_invalida", "Os adicionais vêm numa lista por plano.");
  }
  if (!inteiroDeZeroPraCima(entrada.valor_fipe_centavos)) {
    return erro("entrada_invalida", "Informe o valor FIPE do veículo.");
  }
  if (entrada.ano_modelo != null && !inteiroDeZeroPraCima(entrada.ano_modelo)) {
    return erro("entrada_invalida", "Informe um ano válido.");
  }
  if (entrada.cupom_pct != null && !CUPONS.includes(entrada.cupom_pct)) {
    return erro("entrada_invalida", "O cupom pode ser de 5%, 10% ou 15%."); // R22
  }
  if (Object.values(entrada.adesoes ?? {}).some((v) => !inteiroDeZeroPraCima(v))) {
    return erro("entrada_invalida", "A adesão combinada precisa ser de zero para cima."); // R23
  }
  return null;
}

/** R1 a R3 */
function acharRegional(entrada: EntradaDaCotacao, dados: DadosDoMotor): Regional | ResultadoErro {
  const base = dados.bases.find((b) => b.id === entrada.base);
  if (!base) return erro("base_inexistente", "Esta base não existe.");

  const uf = entrada.uf?.trim().toUpperCase();
  const regional = uf
    ? dados.regionais.find((r) => r.ufs.includes(uf))
    : base.regionais.length === 1
      ? dados.regionais.find((r) => r.id === base.regionais[0])
      : undefined;

  if (!uf && !regional) return erro("uf_obrigatoria", "Escolha o estado de circulação.");
  if (!regional) return erro("uf_sem_regional", `Nenhuma regional atende ${uf}.`);
  if (!base.regionais.includes(regional.id)) {
    return erro("regional_fora_da_base", `A base ${base.nome} não atende a regional ${regional.nome}.`);
  }
  return regional;
}

/** R4 */
function acharTabela(data: string, regional: string, tabelas: Tabela[]): Tabela | undefined {
  return tabelas
    .filter((t) => t.regional === regional && t.vigente_de <= data && (!t.vigente_ate || data <= t.vigente_ate))
    .sort((a, b) => b.vigente_de.localeCompare(a.vigente_de))[0];
}

/** R18 a R24 */
function cotarPlano(
  plano: Plano,
  faixa: Faixa,
  regional: Regional,
  adesaoDeTabela: number,
  entrada: EntradaDaCotacao,
  dados: DadosDoMotor,
): PlanoCotado | ResultadoErro {
  const composicao = plano.composicao[regional.id] ?? { servicos: [], adicionais: [] };
  const pedidos = new Set(entrada.adicionais?.[plano.id] ?? []);

  const adicionais = composicao.adicionais.map((item) => ({
    id: item.adicional,
    nome: dados.adicionais.find((a) => a.id === item.adicional)?.nome ?? item.adicional,
    preco_centavos: item.preco_centavos,
    marcado: pedidos.has(item.adicional),
  }));

  // R21: o conflito vale nos dois sentidos, mesmo que só um dos lados o declare.
  const marcados = adicionais.filter((a) => a.marcado);
  const conflita = (a: string, b: string) =>
    dados.adicionais.find((x) => x.id === a)?.conflita_com.includes(b) ?? false;
  for (const [i, a] of marcados.entries()) {
    const b = marcados.slice(i + 1).find((o) => conflita(a.id, o.id) || conflita(o.id, a.id));
    if (b) return erro("adicionais_conflitantes", `${a.nome} e ${b.nome} não podem ir juntos no ${plano.nome}.`);
  }

  const original = faixa.mensalidades[plano.id];
  const somaAdicionais = marcados.reduce((soma, a) => soma + a.preco_centavos, 0);
  const cheia = original + somaAdicionais;
  const final = entrada.cupom_pct ? aplicarCupom(cheia, entrada.cupom_pct) : cheia;

  return {
    id: plano.id,
    nome: plano.nome,
    descricao: plano.descricao,
    selecionado: plano.id === entrada.plano,
    servicos: composicao.servicos.map(({ servico, detalhe }) => {
      const nome = dados.servicos.find((s) => s.id === servico)?.nome ?? servico;
      return detalhe ? `${nome} — ${detalhe}` : nome;
    }),
    adicionais,
    mensalidade_original_centavos: original,
    adicionais_centavos: somaAdicionais,
    cupom_pct: entrada.cupom_pct ?? null,
    desconto_centavos: cheia - final,
    mensalidade_final_centavos: final,
    adesao_original_centavos: adesaoDeTabela,
    adesao_final_centavos: entrada.adesoes?.[plano.id] ?? adesaoDeTabela,
  };
}
