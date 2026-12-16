---
tags: [produto, design, auditoria, ux]
status: em-revisao
atualizado: 2026-12-16
---

# Redesenho e auditoria de experiência (16/12/2026)

O redesenho aplicou o [Design System 1.0](../04-padroes/design-system.md) em todas as telas, na branch `36-redesenho` ([#37](https://github.com/Nando1N/trevo-cotacoes/pull/37)). Depois vieram duas branches empilhadas, só locais até o dono do projeto autorizar: `38-proposta` (proposta nova, web e PDF) e `39-funil` (funil refinado e auditoria com o axe). Nenhuma regra comercial, cálculo, permissão, dado ou fluxo mudou: o motor, o banco, as migrações e as ações do servidor não foram tocados. A [auditoria visual](auditoria-visual.md) é a base do que foi corrigido.

## Como foi conferido

- **Rotas:** 22, com o administrador, que vê todas (19 com login, mais o login, a proposta do cliente e a proposta que não existe).
- **Larguras:** 360, 390, 430, 768, 1024, 1280 e 1440 px, nos dois temas. Para cada combinação, um script conferiu se havia rolagem lateral e erro de página, e tirou uma foto da página inteira.
- **Resultado:** nenhuma rolagem lateral e nenhum erro de página em nenhuma combinação.
- **Menu:** medido a 1024, 1440 e 2560 px na largura mínima e na máxima. Nenhum texto passa da borda.
- **PDF da proposta:** na `36-redesenho`, 2 planos e 21 serviços em A4, em duas páginas (carro e planos; custos e contato). Na `38-proposta`, a proposta nova sai em 2 páginas A4, com o cabeçalho da tabela de serviços repetido e nada cortado.
- **Acessibilidade automática:** `@axe-core/playwright` 4.14.1, dentro dos testes de tela (`telas/acessibilidade.spec.ts`). Regras WCAG 2.1 A e AA, nas 22 rotas, nos dois temas, a 390 e 1440 px: **nenhuma violação**. A outra sessão de QA rodou o axe antes, em 9 telas da `36-redesenho`, com o mesmo resultado.
- **Olhar humano:** as 22 rotas fotografadas a 360 px nos dois temas e conferidas uma a uma: nada cortado, nada saindo da tela, contraste legível.
- **Testes na `39-funil` (16/12):** 238 de regra, 28 de banco e 32 de tela passando, além de lint, tipos e build.

## Cobertura por rota

"Claro de propósito": o login e a proposta do cliente são sempre claros, nos dois temas (decisão do [#30](https://github.com/Nando1N/trevo-cotacoes/pull/30)). "Teste de tela" quer dizer que um teste do Playwright usa a rota. "Abre sem erro" quer dizer que só o script de rotas passou por ela.

| Rota | Tema claro | Tema escuro | Responsivo | Funcionalidade |
|---|---|---|---|---|
| `/entrar` | ok | claro de propósito | ok | teste de tela |
| `/` início | ok | ok | ok | teste de tela |
| `/negociacoes` funil | ok | ok | ok | teste de tela |
| `/negociacoes/nova` | ok | ok | ok | teste de tela |
| `/negociacoes/[id]` | ok | ok | ok | abre sem erro |
| `/negociacoes/[id]/cotar` | ok | ok | ok | teste de tela |
| `/negociacoes/[id]/editar` | ok | ok | ok | abre sem erro |
| `/cotacoes` histórico | ok | ok | ok | teste de tela |
| `/configuracao/regionais` | ok | ok | ok | abre sem erro |
| `/configuracao/bases` | ok | ok | ok | abre sem erro |
| `/configuracao/servicos` | ok | ok | ok | abre sem erro |
| `/configuracao/adicionais` | ok | ok | ok | teste de tela |
| `/configuracao/planos` | ok | ok | ok | abre sem erro |
| `/configuracao/planos/[id]` | ok | ok | ok | abre sem erro |
| `/configuracao/tabelas` | ok | ok | ok | teste de tela |
| `/configuracao/tabelas/[id]` | ok | ok | ok | teste de tela |
| `/configuracao/usuarios` | ok | ok | ok | teste de tela |
| `/configuracao/conferencia` | ok | ok | ok | teste de tela |
| `/configuracao/design-system` | ok | ok | ok | teste de tela |
| `/p/[token]` proposta | ok | claro de propósito | ok | teste de tela, PDF conferido |
| proposta que não existe | ok | claro de propósito | ok | abre sem erro |
| página que não existe | ok | claro, fora da área com tema | ok | abre sem erro |

Todas as 22 rotas passam pelo axe. Nas telas de negociação e de configuração com "abre sem erro", o redesenho mudou só o CSS, e não o JSX. As páginas de erro e de "não existe" ganharam a marca e um caminho de volta.

## O que já foi feito (essenciais)

| # | Problema | Impacto | Solução aplicada | Risco |
|---|---|---|---|---|
| E1 | Menu estreito cortava o nome, o perfil e o seletor de tema | quem usa não sabe onde está nem quem está logado | largura mínima que cabe o rótulo mais longo, texto que quebra entre palavras, sair e atalhos na linha do tema | nenhum, só tela |
| E2 | Menu de largura fixa, sem modo compacto | em notebook a tabela de preços fica apertada | alça de largura, modo só ícones com dica, tecla `[`, preferência guardada em cookie | nenhum, só tela |
| E3 | Cores fixas espalhadas, tema escuro incompleto | telas com tons diferentes, contraste sem garantia | tudo sobre os tokens do DS, com contraste testado | nenhum, os nomes das classes ficaram iguais |
| E4 | Página de erro sem saída | a pessoa fica presa | botões "Tentar de novo" e "Ir para o início" | nenhum |
| E5 | Proposta do cliente com efeitos (brilho, desfoque) | parecia peça de marketing, pesada no celular | papel limpo nos tokens, mesma estrutura e mesma impressão | conferido no PDF |

| E6 | A proposta não seguia a direção nova: era a proposta antiga com cores novas | não parecia uma proposta comercial de verdade | capa verde com a logo e a da montadora, veículo completo, cartões dos planos, todos os serviços comparados, valores e condições, consultor e rodapé (`38-proposta`) | só tela: os valores vêm prontos do retrato da cotação |
| E7 | Cartões do funil com alturas diferentes, sem logo e sem ações | o funil parecia desalinhado, e abrir ou cotar pedia vários cliques | cartões da mesma altura, logo da montadora, menu de ações, selo do próximo passo, aviso de onde o cartão cai ao arrastar, rolagem dentro da coluna (`39-funil`) | a consulta do funil passou a trazer ano e placa, que já existiam na tabela |

## Proposta comercial (`38-proposta`)

- **Segue a direção nova?** Na `36-redesenho`, não: só cabia em A4. Por isso foi refeita na `38-proposta`.
- **Estrutura:** capa (logo do Trevo, número, validade, prazo, título com o nome do cliente e o carro), seu veículo (logo da montadora, ano, placa quando há, FIPE, onde circula), planos, serviços e coberturas (o que muda entre os planos e o que todos têm), valores e condições, consultor com WhatsApp e PDF, rodapé.
- **Componentes novos:** `LogoDaMontadora` (`src/componentes/montadora.tsx`, com o pacote `simple-icons`, CC0) e `compararServicos` (`src/cotacao/servicos.ts`, com 7 testes). Reaproveitados: marca, ícones, botões e a barra de contato do celular.
- **Sem foto de carro, de propósito:** o briefing proíbe imagem genérica e o sistema não guarda foto do veículo.
- **Limites:** logo só para as montadoras que o `simple-icons` tem; as outras mostram as iniciais. Os serviços não têm categoria no banco, então aparecem na ordem da proposta.

## Funil (`39-funil`)

- Cartão com a mesma estrutura e a mesma altura em todas as colunas: logo e marca, cliente, ano e modelo, mensalidade, selo do próximo passo e responsável.
- Coluna com nome, contagem e uma cor discreta por etapa. No computador, a coluna rola por dentro.
- Mantido: arrastar, o seletor de etapa pelo teclado, o clique que abre a negociação, a busca (agora também pela placa) e o motivo da perda.
- Novo: menu de ações no cartão (abrir, cotar, editar) e, ao arrastar, o aviso "Soltar em …" na coluna de destino.
- Responsivo: 5 colunas no computador, uma etapa por vez com abas até 1180 px.

## Proposto, sem implementar

Estas mudanças alteram o comportamento de dados ou de consulta, mesmo sem mexer em regra. Pelo briefing, ficam documentadas para decisão.

Nada desta lista foi implementado. Cada item espera a aprovação do dono do projeto.

### Alta prioridade

| # | Problema | Impacto | Solução | Complexidade | Risco | Benefício |
|---|---|---|---|---|---|---|
| A1 | O histórico só tem busca por cliente ou número | o vendedor não acha "as propostas que vencem esta semana" | filtros por situação e por validade, na URL | média | baixo: a consulta passa pela mesma RLS | alto |
| A2 | Configuração de faixas sem aviso ao sair com mudança não salva | perder um reajuste digitado | aviso do navegador ao sair com o formulário alterado | baixa | baixo | alto para o administrador |
| A3 | Sem busca geral | para achar um cliente é preciso abrir o funil | `Ctrl+K` com negociações e telas, respeitando o perfil | média | médio: nova consulta, precisa de teste de permissão | médio |

### Melhorias complementares

| # | Problema | Impacto | Solução | Complexidade | Risco | Benefício |
|---|---|---|---|---|---|---|
| C1 | Cada faixa de preço ocupa muita altura | rolagem longa na tabela de preços | linha compacta em telas largas, a ficha atual no celular | média | baixo, só tela, mas o formulário é sensível | médio |
| C2 | A lista de usuários não tem busca | difícil com muitos vendedores | busca por nome e filtro por perfil e base | baixa | baixo | médio |
| C3 | Ordenação das listas é fixa | menos controle no histórico | cabeçalho que ordena, com `aria-sort` | média | baixo | médio |

### Ideias futuras

- Densidade compacta como preferência, no mesmo cookie do menu.
- Atalhos para as ações mais comuns da negociação (cotar, enviar).
- Categoria dos serviços no banco, para a proposta agrupar assistência, cobertura e benefício.
- Foto do veículo, se a operação tiver uma fonte própria e autorizada.
- Relatórios por vendedor e por regional, que já estão [fora do escopo](../05-projeto/decisoes.md#o-que-ficou-de-fora).

## O que já existia e foi mantido

- **Funil:** arrastar o cartão muda a etapa, e o seletor no cartão faz o mesmo pelo teclado. A regra de etapa não mudou.
- **Formulários:** máscaras, campos obrigatórios e retorno de gravação do [#26](https://github.com/Nando1N/trevo-cotacoes/pull/26).
- **Atalhos:** `?` abre a lista, `/` vai para a busca, e agora `[` recolhe o menu.
- **Página que não existe:** fica clara também no tema escuro, como o login, porque mora fora da área do sistema. Não é defeito, mas pode ganhar o tema depois.

## Pendências e limitações para conferir à mão

- **Celular de verdade:** as larguras foram simuladas no Chrome. Falta abrir num aparelho, como vendedor e como administrador.
- **Leitor de tela:** o axe confere nomes e papéis, mas não a experiência de ouvir a tela. Falta passar o NVDA ou o TalkBack no funil e na proposta.
- **Proposta com placa e montadora sem logo:** o banco local não tem esses casos. O nome da marca tem teste de unidade, mas falta ver na tela.
- **Telas com "abre sem erro":** falta um teste de tela para o detalhe e a edição da negociação, regionais, bases, serviços e planos.
- **Dependências novas:** `simple-icons` (CC0, roda na tela) e `@axe-core/playwright` (MPL-2.0, só nos testes). Instaladas com a autorização do dono do projeto, mas ainda não publicadas.
