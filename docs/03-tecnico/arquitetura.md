---
tags: [tecnico]
status: decidido
atualizado: 2026-12-16
---

# Arquitetura

Next.js 16 com TypeScript, Supabase (Postgres, login e permissões) e CSS puro. Nenhuma biblioteca de interface.

```mermaid
flowchart LR
  subgraph Navegador
    V[Vendedor e administrador]
    C[Cliente]
  end
  subgraph Next.js
    T[Telas e ações]
    M[Motor de cálculo]
  end
  subgraph Supabase
    DB[(Postgres com RLS)]
    AU[Login]
  end
  F[API FIPE]
  V --> T
  C -->|link público| T
  T --> M
  T -->|sessão de quem pede| DB
  T -->|chave do servidor, só para gravar cotação e criar usuário| DB
  T --> AU
  T -->|cache de um dia| F
```

## Onde fica cada coisa

| Pasta | O que tem |
|---|---|
| `src/motor` | as 26 regras. Funções puras, sem banco e sem tela |
| `src/cotacao` | o que liga o motor ao sistema: calcular, retrato, situação, próximo passo |
| `src/banco` | clientes do Supabase, sessão, tipos gerados |
| `src/app/(sistema)` | telas com login |
| `src/app/p/[token]` | a proposta pública |
| `src/componentes` | peças de tela |
| `supabase/migrations` | esquema, permissões e funções |
| `telas` | testes no navegador |

## Uma cotação, passo a passo

```mermaid
sequenceDiagram
  participant V as Vendedor
  participant S as Servidor
  participant B as Banco
  V->>S: escolhe plano, adicional ou cupom
  S->>B: lê a configuração numa consulta só
  S->>S: motor calcula
  S-->>V: prévia
  V->>S: gerar cotação, com a prévia que viu
  S->>B: lê de novo
  S->>S: calcula de novo
  alt os valores mudaram
    S-->>V: recusa e mostra os novos
  else iguais
    S->>B: grava o retrato e anda o funil
    S-->>V: cotação com número
  end
```

O navegador nunca manda um preço para gravar. Ele manda as escolhas e o que viu na tela, e o servidor decide.

A leitura da configuração é uma consulta única de propósito. Se fossem várias, um reajuste salvo no meio misturaria tabela velha com nova.

## Testes

| Comando | O que garante |
|---|---|
| `npm test` | regras do motor, formatos e próximo passo |
| `npm run test:banco` | permissões, retrato imutável e os dez casos com dados do banco |
| `npm run test:telas` | a venda inteira e a administração, no navegador |

O GitHub roda lint, tipos, `npm test` e build a cada PR. Os outros dois precisam do banco local com as tabelas recebidas, que não estão no repositório.
