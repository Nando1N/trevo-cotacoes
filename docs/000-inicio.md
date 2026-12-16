---
tags: [moc, inicio]
status: vivo
atualizado: 2026-12-16
---


# Trevo, do cliente à proposta

> Mapa do projeto. Tudo o que se sabe sobre o Trevo mora neste cofre: o negócio, as regras, o código, as decisões e o diário. Os mesmos links funcionam no Obsidian e no GitHub.

## Comece por aqui

- **O que está acontecendo agora:** [Estado atual](00-visao/estado-atual.md)
- **Onde paramos:** [Diário](06-diario/diario.md)
- **Vai mexer no código, gente ou IA:** [Regras para quem programa](04-padroes/regras-para-ia.md)
- **Vai cotar:** [Manual de como cotar](01-produto/manual.md)
- **Visão de cima:** [quadro com o caminho da venda](99-canvas/mapa.canvas), no Obsidian

## As pastas, do porquê ao como

| Pasta | O que guarda |
|---|---|
| `00-visao` | [o negócio](00-visao/o-negocio.md), as palavras e o [estado atual](00-visao/estado-atual.md) |
| `01-produto` | por que cada [tela](01-produto/produto.md) é assim, a [marca](01-produto/marca.md), o [manual](01-produto/manual.md) a [auditoria visual](01-produto/auditoria-visual.md) e a [auditoria de experiência](01-produto/auditoria-ux.md) |
| `02-regras-de-negocio` | [as 26 regras](02-regras-de-negocio/regras.md), uma nota por tema |
| `03-tecnico` | [arquitetura](03-tecnico/arquitetura.md), [banco](03-tecnico/banco.md), [segurança](03-tecnico/seguranca.md), [publicação](03-tecnico/publicacao.md) |
| `04-padroes` | [regras para quem programa](04-padroes/regras-para-ia.md), [padrões de código](04-padroes/padroes-de-codigo.md), [design system](04-padroes/design-system.md), [lições aprendidas](04-padroes/licoes-aprendidas.md) |
| `05-projeto` | [decisões e o que ficou de fora](05-projeto/decisoes.md), [uso de IA](05-projeto/uso-de-ia.md), [histórico](05-projeto/historico.md) |
| `06-diario` | uma nota por dia de trabalho, e o [índice](06-diario/diario.md) |
| `99-canvas` | quadros visuais |
| `_templates` | modelos de nota de diário, decisão e regra |

## As regras por tema

- [Em que faixa cai (R10 a R13)](02-regras-de-negocio/em-que-faixa-cai.md)
- [O que dá para negociar (R22 a R24)](02-regras-de-negocio/o-que-da-para-negociar.md)
- [O que está incluído (R18 a R21)](02-regras-de-negocio/o-que-esta-incluido.md)
- [O que fica gravado (R25 e R26)](02-regras-de-negocio/o-que-fica-gravado.md)
- [Qual tabela vale (R1 a R4)](02-regras-de-negocio/qual-tabela-vale.md)
- [Quanto custa (R14 a R17)](02-regras-de-negocio/quanto-custa.md)
- [Que veículo é esse (R5 a R9)](02-regras-de-negocio/que-veiculo-e-esse.md)

## Situação das notas

Cada nota diz no topo em que pé está:

- `decidido`: fundamentado. Mudar pede uma nova decisão registrada.
- `em-aberto`: falta uma decisão antes de construir.
- `vivo`: muda sempre, como este mapa, o estado atual e o diário.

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
