---
tags: [produto]
status: decidido
atualizado: 2026-12-16
---

# Produto

O que orientou as telas: **o vendedor está com o cliente esperando**. Cada tela responde o que ele precisa fazer em seguida.

## Início: quem chamar agora

A tela abre com três números (abertas, enviadas, vendas) e entrega o resto do espaço a uma fila de ações, na ordem de urgência:

| Ordem | O que fazer | Quando |
|---|---|---|
| 1 | Fechar a venda | a proposta vence hoje ou amanhã |
| 2 | Chamar o cliente | o link foi aberto |
| 3 | Enviar a proposta | está pronta e parada |
| 4 | Confirmar se chegou | dois dias sem abrir |
| 5 | Cotar de novo | venceu |
| 6 | Cotar | ainda sem cotação |
| 7 | Dar um retorno | ficou fora da tabela |

Proposta enviada há pouco não aparece: é a vez do cliente. A regra está em [`proximo-passo.ts`](../../src/cotacao/proximo-passo.ts).

## Nova negociação: uma tela só

Cliente e veículo juntos. A busca FIPE preenche ano e valor, mas **nunca trava a venda**: se ela cair, as sugestões vêm da nossa lista e o valor é digitado.

Trocar o modelo apaga o ano e o valor que vieram da FIPE, para ninguém cotar um carro com o preço de outro.

## Cotador: comparar sem fazer conta

Os planos ficam lado a lado, com o preço em destaque. Em negrito, os serviços que só aquele plano tem, que é o que o cliente pergunta. Cada escolha recalcula no servidor.

O plano não é obrigatório. Sem escolha, a proposta mostra todos e o cliente decide.

## Proposta: um documento

Uma folha com a marca no topo, número e validade. Todos os serviços aparecem, sem "e mais 13". A participação é explicada em uma frase, porque é um valor alto que só aparece quando algo dá errado. Imprime em uma página A4.

Depois de vencida, continua abrindo, avisa a data e troca o botão para **Pedir valores novos**.

## Funil

No computador, cinco colunas com arrastar. No celular, uma etapa por vez. Todo cartão tem também um seletor, para teclado e leitor de tela. Perda pede motivo.

## Palavras com cuidado

- "Link aberto", e não "cliente leu". É só o que dá para afirmar.
- "Fora da tabela" sempre vem com o motivo, porque o vendedor vai precisar explicar.

## Marca

O símbolo é um **trevo rodoviário** visto de cima, que também é o trevo da sorte. O verde `#00694B`, o filete branco e a letra Overpass vêm das placas de estrada. O amarelo só aparece quando algo pede atenção. Está em [`docs/imagens`](../imagens).
