---
tags: [visao, estado]
status: vivo
atualizado: 2026-12-16
---

# Estado atual

> O sistema como ele está hoje. Atualizado no fim de cada sessão. O detalhe de cada dia está no [diário](../06-diario/diario.md).

## Em uma frase

O sistema está **publicado em https://trevo-cotacoes.vercel.app**, completo, testado e documentado. Falta o dono do projeto testar, aprovar e enviar a entrega.

## Pronto

| Parte | Como está | Onde |
|---|---|---|
| Motor com as 26 regras | 10 de 10 casos oficiais ao centavo | [#5](https://github.com/Nando1N/trevo-cotacoes/pull/5) |
| Banco, permissões e cotação que não muda | testado contra um Postgres de verdade | [#6](https://github.com/Nando1N/trevo-cotacoes/pull/6) |
| Marca, login e menus | por perfil, com acesso bloqueado saindo na hora | [#11](https://github.com/Nando1N/trevo-cotacoes/pull/11) |
| Venda: cliente, FIPE, cotador, proposta, envio | testada no navegador, inclusive no celular | [#12](https://github.com/Nando1N/trevo-cotacoes/pull/12) |
| Início com o próximo passo e funil | testado no navegador | [#13](https://github.com/Nando1N/trevo-cotacoes/pull/13) |
| Configuração pelo administrador e Conferência | testada no navegador | [#14](https://github.com/Nando1N/trevo-cotacoes/pull/14) |
| Cabeçalhos de segurança | conferidos na resposta do servidor | [#17](https://github.com/Nando1N/trevo-cotacoes/pull/17) |
| README, manual, vídeo de 43 s e fotos | com preços inventados | [#17](https://github.com/Nando1N/trevo-cotacoes/pull/17) |
| Cofre, regras para IA, lições e diário | o `CLAUDE.md` carrega as regras | [#19](https://github.com/Nando1N/trevo-cotacoes/pull/19) |
| Publicação | conferida de fora, sem login, no celular | [#20](https://github.com/Nando1N/trevo-cotacoes/pull/20) |
| Auditoria de QA | motor, banco, cotação repetida e acessibilidade, com as migrations no banco publicado | [#22](https://github.com/Nando1N/trevo-cotacoes/pull/22) |
| Servidor em São Paulo | telas em média 62% mais rápidas | [#25](https://github.com/Nando1N/trevo-cotacoes/pull/25) |
| Máscaras e busca nos formulários | celular, placa, ano, dinheiro, estado, marca e modelo | [#26](https://github.com/Nando1N/trevo-cotacoes/pull/26) |
| Proposta nova | prazo, veículo, plano escolhido, barra no celular e PDF | [#28](https://github.com/Nando1N/trevo-cotacoes/pull/28) |
| Tema claro e escuro, ícones e atalhos | o login e a proposta ficam sempre claros | [#30](https://github.com/Nando1N/trevo-cotacoes/pull/30) |
| Funil 10 por vez, com busca, e passos no celular | conferido de 320 a 2560 px | [#33](https://github.com/Nando1N/trevo-cotacoes/pull/33) |

**Testes:** 140 de regra, 28 de banco e 18 de tela, todos passando. O GitHub roda lint, tipos, testes e build em cada PR, e todos os PRs passaram.

**Telas:** fotografadas de 320 px a 3440 px de largura, sem rolagem lateral.

## Falta

| # | O quê | Quem |
|---|---|---|
| 1 | Testar o app no celular, como vendedor e como administrador, e aprovar | dono do projeto |
| 2 | Enviar o formulário de entrega até 17/12, 19h | dono do projeto, com a IA |
| 3 | Abrir o app antes da avaliação e da entrevista, para o banco não pausar | IA ou dono do projeto |
| 4 | Olhar o redesenho de todas as telas (branch `36-redesenho`, [auditoria](../01-produto/auditoria-ux.md)) e decidir se entra antes da entrega. O Design System 1.0 já foi aprovado | dono do projeto |
| 5 | Subir o redesenho junto: #35, #37 e as branches `38-telas` ([auditoria das telas](../01-produto/auditoria-telas.md)), `38-proposta` e `39-funil`, com CI verde | IA, com o OK do dono do projeto |

## Riscos

- **Prazo:** a entrega fecha na quinta, 17/12, às 19h.
- **Pausa do Supabase:** projeto gratuito pausa depois de uma semana parado. Conferir o link antes da avaliação e da entrevista.
- **Repositório público:** antes de cada push, conferir o que vai. Veja o que nunca entra em [regras para quem programa](../04-padroes/regras-para-ia.md), na parte "O repositório é público".

## Fora do escopo, de propósito

Estão em [decisões](../05-projeto/decisoes.md#o-que-ficou-de-fora): editar a lista de veículos, aceite da proposta pelo cliente, envio automático de WhatsApp, transferência entre vendedores e relatórios.
