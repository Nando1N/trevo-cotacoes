---
tags: [regra, moc]
status: decidido
atualizado: 2026-12-16
---

# As 26 regras

O cálculo mora em [`src/motor`](../../src/motor), sem banco, tela ou relógio: entra o pedido e a configuração, sai um resultado. Aqui as regras estão agrupadas pela pergunta que respondem. Os testes citam o número de cada regra, em [`regras.test.ts`](../../src/motor/regras.test.ts).

O motor devolve uma de três respostas:

- **erro**: falta ou sobra algo no pedido, e dá para corrigir
- **fora da tabela**: o pedido está certo e o veículo não tem preço
- **ok**: os planos e os valores

```mermaid
flowchart TD
  UF[Estado] --> R[Regional, R1 a R3]
  R --> T[Tabela vigente, R4]
  T --> L[Lista de veículos dela, R6]
  L --> C[Categoria, R5 a R8]
  C --> AN{Ano coberto? R9}
  AN -- não --> F[Fora da tabela]
  AN -- sim --> FX{Cai numa faixa? R10 e R11}
  FX -- não --> F
  FX -- sim --> P[Planos, R12 e R13]
  P --> V[Adesão e participação, R14 a R17]
  V --> S[Serviços e adicionais, R18 a R21]
  S --> D[Cupom e adesão combinada, R22 a R24]
  D --> G[Validade e retrato, R25 e R26]
```

## Por tema

| Regras | Pergunta |
|---|---|
| R1 a R4 | [Qual tabela vale](qual-tabela-vale.md) |
| R5 a R9 | [Que veículo é esse](que-veiculo-e-esse.md) |
| R10 a R13 | [Em que faixa cai](em-que-faixa-cai.md) |
| R14 a R17 | [Quanto custa](quanto-custa.md) |
| R18 a R21 | [O que está incluído](o-que-esta-incluido.md) |
| R22 a R24 | [O que dá para negociar](o-que-da-para-negociar.md) |
| R25 e R26 | [O que fica gravado](o-que-fica-gravado.md) |

## Como saber se continua certo

- `npm test` roda as regras com uma operação inventada e, se o arquivo recebido estiver na pasta, os dez casos oficiais
- **Configuração > Conferência** roda os dez casos contra as tabelas que estão no banco naquele momento, e aceita casos novos colados
