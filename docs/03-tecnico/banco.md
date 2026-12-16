---
tags: [tecnico, banco]
status: decidido
atualizado: 2026-12-16
---

# Banco

O esquema está em [`supabase/migrations`](../../supabase/migrations). Os nomes seguem o arquivo recebido, para a carga e as regras falarem a mesma língua.

```mermaid
erDiagram
  regionais ||--o{ regional_ufs : tem
  bases }o--o{ regionais : atende
  regionais ||--o{ tabelas : usa
  tabelas ||--o{ faixas : tem
  faixas ||--o{ faixa_mensalidades : cobra
  planos ||--o{ faixa_mensalidades : custa
  planos }o--o{ regionais : "composição por regional"
  tabelas }o--|| listas_de_veiculos : cobre
  bases ||--o{ perfis : reúne
  perfis ||--o{ negociacoes : conduz
  negociacoes ||--o{ cotacoes : gera
  negociacoes ||--o{ negociacao_historico : registra
  cotacoes ||--|| proposta_situacao : acompanha
```

## Regras que o banco garante

Uma tela pode ter defeito. Estas regras valem mesmo assim:

- um estado pertence a uma regional só (o estado é a chave)
- duas faixas da mesma categoria não se encostam
- duas tabelas da regional não começam no mesmo dia, porque não haveria desempate
- participação é fixa ou percentual, nunca as duas
- negociação perdida tem motivo
- dinheiro é inteiro, em centavos

## O retrato que não muda

`cotacoes` guarda tudo em `retrato`: cliente, veículo, vendedor, valores e os serviços por extenso. Ler uma cotação antiga não consulta nenhuma outra tabela.

Um gatilho recusa alterar, apagar ou esvaziar, **inclusive com a chave de serviço**. O que acontece depois (envio, acessos) fica em `proposta_situacao`.

## Número e link

O número é sequencial, porque as pessoas falam dele ao telefone. O link usa 144 bits aleatórios, porque número sequencial dá para adivinhar.

## Carga

`npm run carga` lê `dados/dados.json`, confere as quantidades e cria os dois acessos de teste. Pode rodar de novo: volta a configuração ao arquivo e não toca em negociação nem cotação.
