---
tags: [visao, estado]
status: vivo
atualizado: 2026-12-16
---


# Estado atual

> O sistema como ele está hoje. Atualizado no fim de cada sessão. O detalhe de cada dia está no [diário](../06-diario/diario.md).

## Em uma frase

O sistema está completo e testado, com a documentação, o manual e o vídeo prontos. **Falta publicar**: o banco de produção ainda não foi criado.

## Pronto

| Parte | Situação |
|---|---|
| Motor com as 26 regras | 10 de 10 casos oficiais ao centavo |
| Banco, permissões e cotação que não muda | testado contra um Postgres de verdade |
| Venda: cliente, cotador, proposta, envio, funil | testada no navegador |
| Configuração pelo administrador e Conferência | testada no navegador |
| Cabeçalhos de segurança | conferidos na resposta |
| Documentação, manual, vídeo e README | no ar no GitHub |
| Cofre organizado, regras para IA e diário | 2026-12-16 |

Testes: 108 de regra, 18 de banco e 11 de tela, todos passando. O GitHub roda lint, tipos, testes e build em cada PR.

## Em andamento

- **Publicação** ([issue #16](https://github.com/Nando1N/trevo-cotacoes/issues/16)), na branch `16-publicacao`.
  - Vercel: login feito.
  - Supabase: a criação do projeto foi recusada pelo limite de projetos gratuitos da conta. Aguarda uma decisão de quem é dono da conta.

## Próximos passos

1. Criar o banco de produção, com cadastro público desligado.
2. Aplicar as migrações, rodar a carga e a demonstração.
3. Publicar na Vercel com as três variáveis de [publicação](../03-tecnico/publicacao.md).
4. Conferir em aba anônima: login dos dois perfis, Conferência 10 de 10, venda pelo celular, proposta sem login.
5. Pôr o link do app no README e lançar a versão 1.0.0.

## Para lembrar

- Tudo o que vai para o GitHub é público. Veja o que nunca entra em [regras para quem programa](../04-padroes/regras-para-ia.md), na parte "O repositório é público".
- Projeto gratuito do Supabase pausa depois de uma semana sem uso. Conferir o link antes de qualquer apresentação.
