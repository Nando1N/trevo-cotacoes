---
tags: [visao, negocio]
status: decidido
atualizado: 2026-12-16
---

# O negócio

A Trevo é uma marca fictícia de **proteção veicular**. O associado paga uma mensalidade e conta com a proteção se bater, for roubado ou precisar de guincho. Quem vende precisa responder três perguntas do cliente: quanto é por mês, o que está incluído e quanto sai do meu bolso se acontecer alguma coisa.

## As palavras

| Palavra | O que é |
|---|---|
| **Negociação** | uma venda em andamento: um cliente, um veículo, as cotações dele e a etapa no funil |
| **Cotação** | os valores calculados num dia. Ganha um número e não muda mais |
| **Proposta** | a cotação como o cliente vê, num link público |
| **Mensalidade** | o valor de todo mês. Sai da tabela, soma adicionais, desconta o cupom |
| **Adesão** | paga uma vez, na entrada. Pode ser combinada com o cliente |
| **Participação** | o que o associado paga se acionar a proteção. Fixa ou um percentual da FIPE |
| **Plano** | um pacote de serviços. Muda de conteúdo conforme a regional |
| **Adicional** | serviço extra, com preço próprio, que soma na mensalidade |
| **Regional** | um grupo de estados com a mesma tabela de preços |
| **Base** | uma equipe de vendas. Atende uma ou mais regionais |
| **Faixa** | um intervalo de valor FIPE com o mesmo preço |
| **Teto** | o maior valor FIPE que a categoria aceita |
| **Fora da tabela** | veículo que não tem preço. Também se registra, com o motivo |

## Quem usa

- **Vendedor.** Atende várias pessoas ao mesmo tempo, quase sempre pelo WhatsApp e muitas vezes pelo celular. Vê só as próprias negociações.
- **Administrador.** Cuida de preços, planos e equipe. Vê tudo.
- **Cliente.** Recebe um link. Não tem login e não precisa saber o que é FIPE para entender a proposta.

## O caminho de uma venda

```mermaid
stateDiagram-v2
  [*] --> NovoLead: cadastra cliente e veículo
  NovoLead --> Cotacao: gera a primeira cotação
  Cotacao --> EmNegociacao: envia a proposta
  EmNegociacao --> Venda
  EmNegociacao --> Perdida: com motivo
  Cotacao --> Perdida: com motivo
```

Gerar e enviar andam o funil sozinhos. O resto é decisão de quem vende, e qualquer etapa pode ser corrigida.

Continue em [as 26 regras](../02-regras-de-negocio/regras.md) ou em [produto](../01-produto/produto.md).
