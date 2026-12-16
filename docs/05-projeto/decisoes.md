---
tags: [projeto, decisao]
status: vivo
atualizado: 2026-12-16
---

# Decisões

Cada uma com o motivo e o que se perde.

| Decisão | Por quê | O que se perde |
|---|---|---|
| Motor separado, sem banco nem tela | dá para testar cada regra e cada borda em milissegundos | um passo a mais para ligar as partes |
| Prévia e gravação calculam separado | o vendedor não promete um preço e grava outro | uma consulta a mais por cotação |
| Retrato em um campo só, e não em tabelas | cotação antiga se lê inteira, sem depender de nada que mudou | relatório por serviço daria mais trabalho |
| Reajuste é tabela nova | a atual vale até a véspera, e dá para preparar antes | mais tabelas na lista |
| Data da cotação editável por todos | as regras dependem da data, e um dos casos oficiais usa uma data antiga | o vendedor pode cotar com a tabela de outro dia. A data fica no retrato |
| Preço do adicional acompanha os planos | pela R19 vale o preço do plano, e mudar só o cadastro pareceria defeito | quem quer preço diferente ajusta no plano |
| CSS puro | poucas telas, marca própria, nada a mais para carregar | sem componentes prontos |
| Tabelas reais fora do repositório | são da operação, e o repositório é público | quem clonar precisa do arquivo para rodar os dez casos |

## O que ficou de fora

- **Editar a lista de veículos.** São cerca de 16 mil modelos, e o material permite deixar só importada.
- **Aceite da proposta pelo cliente.** Mexe com contrato e assinatura. O botão leva ao WhatsApp do vendedor.
- **Envio automático de mensagem.** O WhatsApp abre com o texto pronto, e a pessoa confere antes de enviar.
- **Transferir negociação entre vendedores.** Precisa de regra de comissão, que não temos.
- **Relatórios.** O Início mostra só o que muda o dia de quem vende.

## Dúvidas para a operação

Perguntas que fariam diferença numa versão de verdade:

1. Vendedor pode mesmo cotar com data passada, ou isso é só do administrador?
2. Existe limite para a adesão combinada, ou zero é aceitável sem aprovação?
3. Quem pode dar 15% de cupom?
4. Quando a proposta vence, o preço antigo pode ser honrado?
