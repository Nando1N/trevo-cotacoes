---
tags: [visao, estado]
status: vivo
atualizado: 2026-12-16
---

# Estado atual

> O sistema como ele está hoje. Atualizado no fim de cada sessão. O detalhe de cada dia está no [diário](../06-diario/diario.md).

## Em uma frase

O sistema está completo, testado e documentado. **Falta publicar**: o banco de produção ainda não existe, porque a conta do Supabase atingiu o limite de projetos gratuitos.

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

**Testes:** 108 de regra, 18 de banco e 11 de tela, todos passando. O GitHub roda lint, tipos, testes e build em cada PR, e todos os 9 PRs passaram.

**Telas:** fotografadas de 320 px a 3440 px de largura, sem rolagem lateral.

## Falta

| # | O quê | Quem | Depende de |
|---|---|---|---|
| 1 | Definir a conta do Supabase de produção | dono da conta | nada |
| 2 | Criar o banco, com cadastro público desligado | IA | 1 |
| 3 | Aplicar as migrações, a carga e a demonstração | IA | 2 |
| 4 | Publicar na Vercel com as três variáveis | IA | 3 |
| 5 | Conferir em aba anônima: os dois logins, Conferência 10 de 10, uma venda pelo celular, proposta sem login, rota fechada sem login | IA | 4 |
| 6 | Pôr o link no README e no GitHub, lançar a versão 1.0.0 e fechar a [issue #16](https://github.com/Nando1N/trevo-cotacoes/issues/16) | IA | 5 |
| 7 | Testar o app e aprovar | dono do projeto | 5 |
| 8 | Enviar o formulário de entrega | dono do projeto, com a IA | 7 |

Os passos 2 a 6 levam cerca de 40 minutos depois do passo 1.

## Riscos

- **Prazo:** a entrega fecha na quinta, 17/12, às 19h. Sem o banco, não há link para entregar, e link que não abre reprova.
- **Pausa do Supabase:** projeto gratuito pausa depois de uma semana parado. Conferir o link antes da avaliação e da entrevista.
- **Repositório público:** antes de cada push, conferir o que vai. Veja o que nunca entra em [regras para quem programa](../04-padroes/regras-para-ia.md), na parte "O repositório é público".

## Fora do escopo, de propósito

Estão em [decisões](../05-projeto/decisoes.md#o-que-ficou-de-fora): editar a lista de veículos, aceite da proposta pelo cliente, envio automático de WhatsApp, transferência entre vendedores e relatórios.
