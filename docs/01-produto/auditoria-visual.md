---
tags: [produto, marca, design, auditoria]
status: em-aberto
atualizado: 2026-12-16
---

# Auditoria visual do Trevo (16/12/2026)

Só leitura: nada foi alterado. A base é o código em `main` (478507a), mais as mudanças ainda sem commit da sessão de QA, e as fotos de `docs/imagens/telas`, tiradas antes dessas mudanças. Regionais, Bases, Serviços, Adicionais, Usuários e Conferência foram avaliadas pelo código, sem foto nova.

## 1. Arquitetura visual

| Item | Como está hoje |
|---|---|
| Framework | Next.js 16.5 (App Router), React 19.3, componentes de servidor e alguns de cliente (`"use client"`) |
| Biblioteca de interface | Nenhuma. Sem Tailwind, sem shadcn, sem CSS Modules |
| Estilos | Dois arquivos CSS globais: `src/app/globals.css` (372 linhas, com as mudanças do QA) e `src/app/p/[token]/proposta.css` (64 linhas). Nomes de classe em português (`.cartao`, `.botao`, `.plano`) |
| Variáveis | 14 variáveis em `:root` (`--placa`, `--asfalto`, `--cinza`, `--linha`, `--fundo`, `--papel`, `--alerta`, `--erro`, `--raio`, `--respiro`…) |
| Fonte | Overpass por `next/font/google` (`--letra`), uma família só |
| Ícones | Nenhuma biblioteca. O check, a seta do `<details>` e a seta da busca são desenhados em CSS. O símbolo é um SVG em `src/componentes/marca.tsx` |
| Páginas | `src/app/(sistema)/` (área logada, layout com menu), `src/app/p/[token]` (proposta pública), `src/app/entrar`, `not-found`, `error` |
| Componentes | 19 em `src/componentes/`. Os de interface: `marca`, `menu`, `formulario`, `cadastro`, `campo-com-mascara`, `campo-de-busca`, `faixas`, `funil`, `mudar-etapa`, `enviar-proposta`, `acoes-da-proposta`, `excluir`, `conferencia` |
| Formulários | `formulario.tsx` envolve as ações do servidor (recado de erro e de sucesso, confirmação inline com `role="alertdialog"`). Campos com `.campo` e `.grade-campos`; dinheiro com `.dinheiro` |
| Tabelas | `<table class="lista">`, que vira cartão abaixo de 760 px usando `data-rotulo` |
| Cartões | `.cartao` (fundo branco, borda de 1 px, raio de 14 px), usado em 15 arquivos. A negociação tem 5 |
| Modais | Nenhum. Confirmação dentro da página e cadastros em `<details>` (acordeão) |

O ponto forte é que **o código de tela quase não tem cor**: só um hex fora do CSS (`themeColor` em `layout.tsx`) e só dois `style={{}}` (o tamanho da marca e `--planos` das faixas). O tema pode ser feito quase todo no CSS.

## 2. Identidade visual

### Cores e onde aparecem

| Variável | Valor | Uso |
|---|---|---|
| `--placa` | `#00694B` | menu inteiro, botões, links, plano escolhido, topo da proposta |
| `--placa-escura` | `#004D38` | botão com o mouse em cima, texto sobre o verde claro |
| `--placa-clara` | `#E3F1EC` | opção marcada, recado de sucesso, contato da proposta |
| `--asfalto` | `#1A2220` | texto |
| `--cinza` | `#56635F` | texto de apoio |
| `--linha` | `#D8DFDC` | bordas e divisórias |
| `--fundo` | `#F2F5F4` | fundo da área logada |
| `--alerta` | `#FFCF33` | foco do teclado, etiqueta, "passo" no funil, proposta vencida |
| `--erro` | `#A8201A` | erro |

**Cores fixas fora das variáveis** (é isso que quebra um tema escuro): `#fff` 14 vezes, `#8b9893` 5 vezes (a borda dos campos, das opções, das abas e dos botões de ordenar), `#c4e2d7` 3 vezes (texto claro sobre o verde), `#e6ebe9` e `#e6ecea` (dois cinzas quase iguais), `#ffffff40` e `#ffffff55`. Na proposta: `#dfe6e3` e duas sombras com cor fixa. Também `themeColor`, `icon.svg` e `opengraph-image.png`.

### Símbolo e logotipo

- O símbolo é um único `path` com traço (`stroke`), em `currentColor`. Por isso já aceita qualquer cor e é fácil fazer variantes: positivo, negativo, monocromático e só o símbolo.
- O logotipo é **texto ao vivo** ("Trevo" em Overpass 800 e "Proteção Veicular" pequeno), e não um desenho. Muda conforme a fonte carrega, e o tamanho vem de uma conta no `style` (`tamanho * 0.78`). Para virar marca de verdade, ele precisa ser um SVG desenhado, com espaçamento ajustado à mão.
- O símbolo aparece em 4 lugares: no `marca.tsx`, no `icon.svg` (cópia do mesmo `path`), como marca-d'água no login e no topo da proposta, e na imagem de compartilhamento. Cada um é uma cópia separada.
- O elemento próprio da marca é o **filete branco por dentro do verde**, como a borda de uma placa (`.placa`, `.folha-topo`: `border` branca mais `outline` verde). Ele é bom e só aparece em dois lugares. Pode virar a assinatura do sistema.

### O que se repete ou não combina

- **Seis versões de "botão de escolher"** com a mesma ideia e regras diferentes: `.opcoes label`, `.abas a`, `.funil-etapas button`, `.ordenar-botoes button`, `.menu-botao` e `.botao.claro`.
- **Seis raios**: 6, 8, 10, 12, 14 e 99 px.
- **Cerca de 15 tamanhos de letra soltos** (0,8 / 0,82 / 0,85 / 0,88 / 0,9 / 0,92 / 0,94 / 1,15 / 1,2 / 1,3 / 1,35 / 1,4 / 1,5 rem…), sem escala.
- **A letra cresce com a tela**: `html { font-size: clamp(16px, 12px + 0.28vw, 21px) }`. Num monitor de 2040 px tudo fica em 17 a 18 px, e no ultrawide chega a 21 px. É a principal causa do ar "pesado": botões altos, títulos grandes e pouco ar em volta. SaaS premium usa uma base fixa (15 a 16 px) e aproveita a tela grande com largura máxima e colunas.
- **Sublinhado em todo link**, inclusive no nome do cliente nas listas e no funil. Fica muito ruído.
- **Dois cinzas de fundo** (`#e6ebe9`, `#e6ecea`) e um terceiro na proposta (`#dfe6e3`).
- **Classe `.busca` com dois donos**: a lista de sugestões nova (do QA, ainda sem commit, linha 75) e o formulário de busca do Histórico (linha 243, `display: flex`). A regra de baixo vence e muda a caixa da busca de modelo. É um defeito real, que precisa de nome próprio para cada uma (veja a seção 6).

## 3. Temas claro e escuro

**Como fazer**

1. Duas camadas de variáveis: **primitivas** (a paleta, como `--verde-600` e `--neutro-900`) e **semânticas** (o papel de cada cor, como `--superficie`, `--texto`, `--borda`, `--acento`, `--sobre-acento`). As telas só usam as semânticas.
2. O claro fica em `:root`. O escuro troca só as semânticas em `:root[data-tema="escuro"]`, mais `color-scheme: dark`, para os campos, a barra de rolagem e o calendário do navegador acompanharem.
3. A opção "Sistema" segue `prefers-color-scheme` quando a pessoa não escolheu nada.

**Como guardar a preferência**: num cookie `tema` (claro, escuro ou sistema), lido pelo `layout.tsx` raiz com `cookies()`, que coloca `data-tema` no `<html>` já na primeira resposta. Assim a tela não pisca branco antes de escurecer, e não precisa de script na página. A área logada já é dinâmica por causa do login, então isso não custa nada. Para trocar o tema, um seletor no rodapé do menu grava o cookie e muda o atributo na hora. Não encosta em login, banco nem permissões.

**A proposta pública fica sempre clara.** Ela é um documento: o cliente imprime, salva em PDF e manda para alguém. O escuro ali atrapalha a impressão e não ajuda a vender.

**O que precisa de adaptação**: o menu (todo verde hoje, e no escuro vira superfície escura com acento verde), os campos (borda `#8b9893` fixa), as etiquetas (`.etiqueta.alerta` com texto escuro sobre âmbar), as colunas do funil, a lista da busca (sombra), o foco (âmbar com contorno `--asfalto`, que some no escuro), o check dos serviços, `.reajuste`, `.recado`, `.confirmacao`, o `pre` da conferência e os ícones em CSS. O verde `#00694B` sobre fundo escuro tem contraste baixo. O escuro pede um verde mais claro para texto e link (na faixa de `#3FBF8F` a `#5FD3A6`) e mantém o verde da marca em áreas cheias.

**Como evitar cor solta daqui em diante**: uma regra no `stylelint` (`color-no-hex` fora do arquivo de variáveis) e um teste no CI que procura `#` em `*.tsx` e nos CSS das telas.

## 4. Diagnóstico tela por tela

| Tela | O que está bom | Problemas |
|---|---|---|
| **Início** | Ordem por quem está perto de fechar. Ação clara por linha | 2 cartões grandes para pouca informação. Números de 3 rem com zeros enormes. Na fila, "Ver os planos" quebra em 2 linhas e empurra o WhatsApp para fora do alinhamento. Nome do cliente sublinhado. O "passo" não tem cor por urgência |
| **Funil** | 5 colunas, arrastar, troca de etapa sem arrastar, versão de celular com abas | Cada ficha tem um `select` de 46 px, que pesa mais que o nome. Chip amarelo em quase toda ficha, então nada se destaca. Colunas cinzentas de 60vh com muito vazio. Nome sublinhado. Sem valor total por coluna |
| **Nova negociação** | Dois blocos lógicos (Cliente e Veículo). Busca de modelo com cara própria | Cada bloco é um cartão grande, e o botão fica solto embaixo. "Placa" e "Estado" desalinhados com a linha de cima. Foco âmbar com contorno preto (acessível, mas pesado) |
| **Seleção de planos (cotador)** | Preço grande, plano escolhido com borda e botão cheio, resumo fixo ao lado | O nome do adicional quebra ("Carro reserva: +15 / dias") porque o preço ocupa a coluna. Os cartões dos planos ficam muito compridos (lista inteira de serviços). O resumo repete adesão e validade. Três colunas iguais de cartão: parece tabela de preço de template |
| **Cotação (negociação)** | Tudo o que a venda precisa numa tela | 5 cartões empilhados com o mesmo peso. A ação principal (enviar) não se destaca do histórico |
| **Proposta pública** | A melhor tela. Tem cara de documento e a placa no topo | O preço aparece só depois do título e dos dados. A lista de 21 serviços domina a página. Não mostra o que muda de um plano para o outro. O símbolo gigante na marca-d'água fica cortado. O "Escolhido" em âmbar compete com o verde |
| **Histórico e propostas** | Tabela que vira cartão no celular, busca | Tabela simples, sem filtro por situação em destaque. Conflito da classe `.busca` |
| **Regionais, Bases, Serviços, Adicionais** | Mesmo molde (`cadastro.tsx`), consistente | Lista de acordeões dentro de um cartão: cada linha mostra pouco (nome e uma linha cinza), e para ver qualquer coisa é preciso abrir. Sem contagem ou situação visível na linha |
| **Planos** | Ordem e composição do plano em uma tela | Edição longa. Os botões de subir e descer têm estilo próprio |
| **Tabelas de preços** | Explica o reajuste no topo | Um cartão por regional com uma linha só: muita borda e muito vazio. Na prática é uma lista de 5 a 6 itens |
| **Editor de faixas** | Grade densa com container query, funciona de 320 px ao ultrawide | É a tela mais complexa e arriscada. Vale só pintar de novo, e não reconstruir |
| **Usuários** | Criar e bloquear na mesma tela | Mesmo molde de acordeão. O papel e a situação (bloqueado) podiam aparecer como etiqueta na linha |
| **Conferência** | Placar claro ("10 de 10") | O placar é texto. Merecia um número grande com cor de aprovado ou reprovado. O JSON em `textarea` simples |
| **Entrar** | Painel verde com a placa | Metade da tela verde no computador. Ok para a marca, mas pesado |
| **Menu** | Agrupado, com indicação da página atual | 268 px de verde cheio dominam todas as telas e dão o ar de "painel administrativo". O item atual é uma pílula branca, contraste máximo, que disputa com o título da página |

## 5. Plano técnico

### Arquivos

| Muda | Arquivo |
|---|---|
| Sim, o centro de tudo | `src/app/globals.css` → dividir em `estilos/tokens.css` (primitivas e semânticas, claro e escuro), `estilos/base.css`, `estilos/componentes.css` e `estilos/telas.css` |
| Sim | `src/app/p/[token]/proposta.css` (só tokens, e sempre claro) |
| Sim | `src/app/layout.tsx` (cookie de tema, `data-tema`, `themeColor` claro e escuro) |
| Sim | `src/componentes/marca.tsx` (logo em SVG desenhado, variantes) e `src/app/icon.svg`. Opcional: `opengraph-image.png` |
| Sim | `src/componentes/menu.tsx` (menu mais leve, seletor de tema) |
| Só classes e marcação | As 15 telas de `src/app/(sistema)`, `funil.tsx`, `cotador.tsx`, `cadastro.tsx`, `conferencia.tsx`, `enviar-proposta.tsx`, `formulario-negociacao.tsx` |
| Não muda | `src/motor`, `src/cotacao`, `src/banco`, `src/formato`, `supabase/`, `src/proxy.ts`, as `acoes.ts` e as rotas de `api/` |

### Reaproveitar ou reconstruir

- **Reaproveitar como estão** (só pintar de novo): `formulario`, `campo-com-mascara`, `campo-de-busca`, `faixas`, `excluir`, `mudar-etapa`, `acoes-da-proposta`, a tabela `.lista` e o comportamento de celular.
- **Unificar**: as 6 versões de botão de escolher viram um componente de CSS só (`.escolha`, com tamanho P e M), e as etiquetas viram uma escala com significado (neutra, sucesso, atenção, perigo, informação).
- **Reconstruir o visual** (sem mudar dados nem ações): menu, Início, ficha do funil, cartão de plano do cotador, topo e bloco de preço da proposta, linha do `cadastro` (mostrar a situação sem abrir) e a lista de Tabelas.

### Tokens recomendados

- **Cor**: verde de 50 a 900 (o 600 é `#00694B`), neutro de 0 a 950 levemente esverdeado, âmbar (atenção), vermelho (perigo) e azul só para informação. Semânticas: `--superficie`, `--superficie-2`, `--superficie-elevada`, `--texto`, `--texto-2`, `--texto-3`, `--borda`, `--borda-forte`, `--acento`, `--acento-hover`, `--acento-suave`, `--sobre-acento`, `--foco`, `--sucesso`, `--atencao`, `--perigo`, cada uma com a versão `-suave`.
- **Letra**: base fixa de 15 px na área logada (16 px na proposta), escala 12 / 13 / 15 / 17 / 20 / 24 / 30 / 38, pesos 400 / 500 / 600 / 800, números tabulares em todo valor.
- **Espaço**: passos de 4 px (4, 8, 12, 16, 24, 32, 48, 64) e largura máxima de conteúdo (cerca de 1280 px, e 1600 px no funil).
- **Raio**: 3 valores (6 nos controles, 10 nos blocos, 999 nas pílulas).
- **Sombra**: 2 níveis, só para o que flutua (lista da busca e menu do celular).
- **Movimento**: 120 e 200 ms, respeitando `prefers-reduced-motion`.

### Ordem de execução, da menor para a maior chance de quebrar

1. **Tokens com os nomes antigos como apelido** (`--placa: var(--acento)`). Não muda nada na tela e prepara o resto.
2. **Trocar as cores fixas** pelos tokens e corrigir o conflito `.busca`.
3. **Escala de letra, espaço e raio**, e a base de 15 px fixa. É aqui que o visual mais muda, e precisa de foto antes e depois de cada tela, de 320 px a 3440 px.
4. **Tema escuro** e o cookie de preferência.
5. **Marca**: logo em SVG desenhado e variantes.
6. **Componentes unificados** (botão de escolher, etiqueta, botão).
7. **Telas, uma por PR**: menu, Início, funil, cotador, negociação, configuração e, por último, a proposta.

Cada passo: `npm test`, `npm run test:banco`, `npm run test:telas`, fotos com `scripts/foto.mjs` e a Conferência com 10 de 10. Os testes de tela procuram as classes `.plano`, `.planos`, `.cadastro`, `.cadastro.novo`, `.faixas li` e `summary`: elas continuam com esse nome, ou o teste muda no mesmo PR.

## 6. Riscos

- **Prazo**: a entrega é em 17/12 às 19h. Um redesenho de 15 telas mais um tema escuro mexe em quase todo o CSS. Um botão escondido ou uma tela quebrada no celular reprova o teste. A recomendação é entregar a versão atual (já conferida) e fazer a evolução visual depois da entrega, numa branch, com uma prévia separada na Vercel, ou fazer antes da entrega só os passos 1 e 2, que não mudam a aparência.
- **Mudanças sem commit**: há 10 arquivos alterados pela sessão de QA (formulário, busca de modelo, validação de campos). O trabalho visual só começa depois que eles virarem um PR.
- **Conflito `.busca`** (já existe nas mudanças sem commit): a regra do Histórico (`display: flex; flex: 0 1 380px`) vence a da busca de modelo. Precisa de nome próprio (`.busca-modelo` e `.busca-historico`) antes da entrega.
