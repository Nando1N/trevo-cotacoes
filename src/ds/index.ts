/**
 * Trevo · Design System 1.0
 * Tokens em src/estilos/tokens.css, estilos em src/ds/ds.css, guia em docs/04-padroes/design-system.md.
 * Página de demonstração: /configuracao/design-system (só administrador).
 */
export { Acoes, Botao, BotaoIcone, LinkTexto } from "./acoes";
export { Avatar, Cartao, Metrica, Metricas, Selo, Situacao, Tabela, Vazio, type Coluna, type Tom } from "./dados";
export {
  BarraLateral,
  CabecalhoDaPagina,
  Container,
  ItemDeNavegacao,
  MolduraDoApp,
  SeletorDeTema,
  Topo,
  Trilha,
  type GrupoDaBarra,
  type ItemDaBarra,
} from "./estrutura";
export {
  AreaDeTexto,
  Busca,
  CaixaDeMarcar,
  Campo,
  Data,
  Entrada,
  Grupo,
  Interruptor,
  OpcaoUnica,
  Segmentos,
  Selecao,
} from "./formulario";
export { Icone, type NomeDoIcone } from "./icone";
export { Confirmacao, Dica, Janela, MenuSuspenso, ProvedorDeAvisos, useAvisar, type ItemDoMenu } from "./interativos";
export { Alerta, Carregando, Esqueleto } from "./retorno";
