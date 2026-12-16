---
tags: [padrao, tecnico, marca]
status: em-revisao
atualizado: 2026-12-16
---

# Design System 1.0

A fundação visual do Trevo: tokens, temas, letra e componentes. Vale para toda tela nova e para o redesenho das telas atuais, que vem na próxima etapa.

- **Ver funcionando:** `/configuracao/design-system`. A página só abre para o administrador.
- **Tokens:** `src/estilos/tokens.css`.
- **Estilos:** `src/ds/ds.css`. Todas as classes começam com `ds-`, para não bater com as classes atuais.
- **Componentes:** `src/ds/`. Importe sempre de `@/ds`.
- **Marca:** `src/componentes/marca.tsx` e o kit em [imagens/marca](../imagens/marca). O guia da marca está em [marca](../01-produto/marca.md).

## Direção

Minimalista, claro e calmo. O verde só aparece onde há ação ou marca.

Ficam de fora: vidro fosco, desfoque, degradê decorativo, neon, sombra pesada, animação longa e cartão que não agrupa nada.

## Tokens

Os componentes usam sempre o **papel** da cor, e nunca o valor. Quem escolhe o valor é o tema.

| Papel | Para quê |
|---|---|
| `--background` | fundo da página |
| `--surface`, `--surface-secondary`, `--surface-elevated` | cartão, faixa, janela e menu |
| `--foreground`, `--muted`, `--subtle` | texto, apoio e legenda |
| `--border`, `--border-strong`, `--border-control` | divisória, contorno e borda de campo |
| `--primary`, `--primary-hover`, `--primary-active`, `--on-primary` | ação principal |
| `--primary-subtle`, `--primary-text`, `--accent` | item atual, verde usado como letra e destaque |
| `--success`, `--warning`, `--danger`, `--info` (cada um com `-subtle`) | situações |
| `--warning-solid` | âmbar da marca, para o selo de destaque |
| `--focus-ring` | anel de foco |

A paleta oficial é a base: Forest Green #065F46, Emerald #0A7A5B, Soft Mint #E6F5EE, Warm White #F6F7F5, Graphite #202824, Muted Gray #8B9491 e Deep Forest #043D2E.

O arquivo também tem:

- **Letra:** de display a legenda, com tamanhos fluidos.
- **Espaço:** em passos de 4 px, de `--space-1` a `--space-20`.
- **Raio:** `sm` 6, `md` 10, `lg` 14 e `xl` 20.
- **Sombra:** `sm`, `md` e `lg`.
- **Altura de controle:** 32, 40 e 48 px. Com dedo, o mínimo sobe para 36 e 44 px.
- **Camadas e movimento:** `--z-*`, `--duration-*` e `--ease-*`.

As larguras de corte estão anotadas no próprio arquivo: 480, 768, 1024, 1280 e 1536 px.

## Temas

O DS usa o mesmo cookie `tema` das telas atuais, com os valores `claro`, `escuro` e `sistema`. Nada muda no banco.

- O layout lê o cookie antes de mandar a página, então a tela não pisca.
- As cores usam `light-dark()`, e o `color-scheme` da página escolhe o lado.
- O `SeletorDeTema` grava o cookie e troca o atributo `data-tema` na hora.
- A troca de cor tem uma transição curta. Ela some com "reduzir movimento".

## Letra

Inter numa família só, com `cv11`. Valor em dinheiro usa `.ds-num` ou `.ds-num-lg`: algarismos de largura igual, para as vírgulas se alinharem numa coluna.

## Componentes

| Grupo | Componentes |
|---|---|
| Estrutura | `Container`, `Trilha`, `CabecalhoDaPagina`, `Topo`, `BarraLateral`, `ItemDeNavegacao`, `MolduraDoApp`, `SeletorDeTema` |
| Ações | `Botao` (primário, secundário, terciário e perigo; `carregando`; com `href` vira link), `BotaoIcone`, `LinkTexto`, `Acoes` |
| Formulário | `Campo`, `Entrada`, `Selecao`, `AreaDeTexto`, `Busca`, `Data`, `CaixaDeMarcar`, `OpcaoUnica`, `Interruptor`, `Grupo`, `Segmentos` |
| Dados | `Cartao`, `Metricas` e `Metrica`, `Selo`, `Situacao`, `Tabela`, `Vazio`, `Avatar`, `Dica` |
| Retorno | `Alerta`, `Janela`, `Confirmacao`, `MenuSuspenso`, `ProvedorDeAvisos` e `useAvisar`, `Carregando`, `Esqueleto` |

Cada componente tem os estados normal, hover, ativo, foco, desativado e carregando, quando o estado faz sentido para ele. A página de demonstração mostra os estados lado a lado.

### Regras de uso

- **Um botão primário por tela.** As outras ações são secundárias ou terciárias.
- **Ação que apaga ou não tem volta** usa `variante="perigo"` e passa por `Confirmacao`. Nela, o foco começa no "Cancelar".
- **Campo sempre com rótulo visível.** O `Campo` liga a ajuda e o erro ao controle, com `aria-describedby` e `aria-invalid`.
- **Botão só com ícone** precisa de `rotulo`, que o leitor de tela fala e a dica mostra.
- **Cor nunca fala sozinha.** `Selo` e `Situacao` sempre têm texto.
- **Aviso** é para o que já aconteceu. Ele some em 5 s, menos o de erro. **Alerta** fica na página. **Janela** pede uma decisão.
- **Tabela** vira fichas abaixo de 768 px de largura disponível. Ela mede pelo espaço que tem, e não pela tela.

## Navegação

A `BarraLateral` separa os grupos com títulos: operação em cima, administração embaixo.

- O item atual tem fundo verde suave e `aria-current="page"`.
- No pé ficam quem está usando e o seletor de tema.
- Abaixo de 1024 px, a `MolduraDoApp` troca a barra por um topo com botão de menu. A barra vira gaveta.
- Com a gaveta aberta, o foco vai para o primeiro link e o conteúdo atrás fica `inert`. Esc fecha e devolve o foco ao botão. Trocar de página também fecha.

### O menu do sistema (`src/componentes/menu.tsx`)

As telas de verdade usam o `Menu`, que segue as mesmas regras e acrescenta:

- **Largura ajustável:** a borda direita arrasta, entre 15rem e 22rem (240 e 352 px com letra de 16 px). Pelo teclado, a alça aceita setas (16 px, ou 48 px com Shift), Home e End. Duplo clique volta ao padrão.
- **Sem texto cortado:** o mínimo cabe o rótulo mais longo. O que não cabe quebra entre palavras, nunca com reticências.
- **Modo compacto:** o botão na borda e a tecla `[` recolhem o menu para só ícones. O nome de cada link continua para o leitor de tela e aparece como dica com o mouse ou o foco.
- **Preferências guardadas:** `menu-largura` e `menu-modo` ficam em cookie, como o `tema`. O layout lê os três antes de mandar a página, então nada pisca.
- **Celular e tablet:** abaixo de 1024 px vira topo com gaveta, que respeita as áreas seguras do aparelho.

O teste `telas/menu.spec.ts` confere o modo compacto, os limites da alça e a gaveta.

## Acessibilidade

- **Contraste:** `src/estilos/tokens.test.ts` calcula o contraste de cada par nos dois temas. Texto precisa de 4,5:1 e borda de controle, foco e marca precisam de 3:1 (WCAG AA, 1.4.3 e 1.4.11). O teste também falha se um token aponta para outro que não existe.
- **Foco:** um anel só, de 2 px com 2 px de folga, em `:focus-visible`.
- **Teclado:** o menu suspenso segue o padrão WAI-ARIA de botão de menu (setas, Home, End, Esc e Tab). A janela usa o `<dialog>` nativo.
- **Movimento:** com "reduzir movimento", as durações vão a zero e o esqueleto para de pulsar.

## Limitações conhecidas

- **Duas camadas de classe:** as telas mantêm os nomes de `globals.css` (`.botao`, `.cartao`, `.lista`), que os testes usam. Desde o redesenho, essas classes só usam os tokens do DS, e as variáveis antigas (`--placa`, `--papel`) são apelidos deles. Componentes novos usam os do DS (`ds-`).
- **Letra que cresce:** a letra base vai de 16 px a 19 px conforme a largura da tela, para o monitor grande não ficar miúdo. Tudo em `rem` cresce junto.
- **Proposta e login claros:** a proposta do cliente e o login ficam sempre claros, porque são papel e primeira impressão. Eles usam os tokens no lado claro.
- **Data:** o seletor de data é o nativo do navegador, que é acessível mas muda de cara entre navegadores.
- **Favicon:** o favicon a 16 px fica no limite da leitura. A 32 px fica bom.
