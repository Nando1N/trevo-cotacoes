# Trevo, do cliente à proposta

Este é o mapa do projeto. A pasta `docs` é um cofre do Obsidian, e os mesmos links funcionam no GitHub. No Obsidian, abra também o [quadro com o caminho da venda](mapa.canvas).

## Usar
- [Manual de como cotar](manual.md)

## Entender o negócio
- [O negócio](negocio/o-negocio.md): as palavras, quem usa e o caminho de uma venda
- [Produto](negocio/produto.md): por que cada tela é assim
- [A marca](negocio/marca.md): símbolo, cores e letra

## Saber de onde sai um valor
- [As 26 regras](regras/regras.md)
  - [Qual tabela vale](regras/qual-tabela-vale.md), R1 a R4
  - [Que veículo é esse](regras/que-veiculo-e-esse.md), R5 a R9
  - [Em que faixa cai](regras/em-que-faixa-cai.md), R10 a R13
  - [Quanto custa](regras/quanto-custa.md), R14 a R17
  - [O que está incluído](regras/o-que-esta-incluido.md), R18 a R21
  - [O que dá para negociar](regras/o-que-da-para-negociar.md), R22 a R24
  - [O que fica gravado](regras/o-que-fica-gravado.md), R25 e R26

## Mexer no sistema
- [Arquitetura](tecnico/arquitetura.md)
- [Banco](tecnico/banco.md)
- [Segurança](tecnico/seguranca.md)
- [Publicação](tecnico/publicacao.md)

## Acompanhar o projeto
- [Decisões e o que ficou de fora](projeto/decisoes.md)
- [Uso de IA](projeto/uso-de-ia.md)
- [Histórico](projeto/historico.md)

```mermaid
flowchart LR
  A[Cliente e veículo] --> B[Comparar planos]
  B --> C[Gerar cotação]
  C --> D[Enviar proposta]
  D --> E[Acompanhar]
  E --> F[Venda]
  E --> G[Perdida, com motivo]
  B -. sem preço .-> H[Fora da tabela, com motivo]
```
