# As 26 regras

O cálculo mora em [`src/motor`](../src/motor), sem banco, tela ou relógio: entra o pedido e a configuração, sai um resultado. Aqui as regras estão agrupadas pela pergunta que respondem. Cada grupo tem testes com o mesmo nome em [`regras.test.ts`](../src/motor/regras.test.ts).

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

## Qual tabela vale (R1 a R4)

A regional sai do estado onde o veículo **circula**, e não de onde o cliente mora. Sem estado, só cota a base que atende uma regional só. A base precisa atender a regional.

Entre as tabelas da regional, vale a que cobre a data da cotação, contando o primeiro e o último dia. Se duas servem, vence a que começou por último.

> É essa última parte que permite o reajuste: a tabela nova passa a valer na data dela sem ninguém precisar encerrar a antiga.

## Que veículo é esse (R5 a R9)

Marca e modelo são comparados sem acento, sem maiúscula e sem pontuação. Dentro da marca:

1. o nome exato da versão vence tudo
2. depois, a família pela qual o modelo começa, e a mais longa vence
3. se empatar entre categorias, decide a ordem de desempate

Caminhão não consulta lista. Uma marca pode ter ano mínimo. Sem ano informado, essa regra não é conferida, e por isso a tela pede o ano.

## Em que faixa cai (R10 a R13)

As **duas pontas** pertencem à faixa. O teto é o fim da maior faixa da categoria, e um centavo acima dele já não cota. O plano aparece se tiver mensalidade na faixa e atender a regional.

> O teto é calculado a partir das faixas. Guardar o número em outro lugar criaria duas verdades depois de um reajuste.

## Quanto custa (R14 a R17)

A adesão é a da faixa ou, se vazia, a padrão da tabela. Adesão **zero** é zero, e não vazia. A participação é a mesma em todos os planos. O rastreador só informa.

Toda conta usa centavos inteiros. Só a participação percentual e o cupom dividem, e meio centavo sobe. A divisão é feita com inteiros grandes: com vírgula flutuante, 1.806,105 pode virar 1.806,10499 e perder o centavo.

## O que está incluído (R18 a R21)

Serviços e adicionais são os do plano **naquela regional**, e o preço do adicional é o que está no plano. Ele soma na mensalidade final. A original fica como estava. Dois adicionais que se excluem não vão juntos, seja qual for o lado que declarou o conflito.

## O que dá para negociar (R22 a R24)

Cupom de 5, 10 ou 15%, só na mensalidade, depois dos adicionais e em todos os planos. A adesão pode ser combinada plano a plano, de zero para cima, e a original fica guardada. A mensalidade não é editável.

## O que fica gravado (R25 e R26)

A proposta vale até sete dias depois da data da cotação, e o último dia ainda vale. A cotação vira um retrato completo, com os serviços escritos por extenso. Nem o administrador muda: o banco recusa. Veja [Banco](banco.md#o-retrato-que-não-muda).

## Como saber se continua certo

- `npm test` roda as regras com uma operação inventada e, se o arquivo recebido estiver na pasta, os dez casos oficiais
- **Configuração > Conferência** roda os dez casos contra as tabelas que estão no banco naquele momento, e aceita casos novos colados
