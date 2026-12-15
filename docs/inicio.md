# Trevo, do cliente à proposta

Este é o mapa da documentação. A pasta `docs` é um cofre do Obsidian: no aplicativo, use **Abrir pasta como cofre** e escolha `docs`. Os mesmos links funcionam aqui no GitHub.

| Se você quer | Comece por |
|---|---|
| cotar agora | [Manual de como cotar](manual.md) |
| entender o negócio sem ver código | [O negócio](negocio.md) |
| saber de onde sai um valor | [As 26 regras](regras.md) |
| entender por que a tela é assim | [Produto](produto.md) |
| mexer no código | [Arquitetura](arquitetura.md) e [Banco](banco.md) |
| saber quem pode o quê | [Segurança](seguranca.md) |
| saber o que foi decidido e o que ficou de fora | [Decisões](decisoes.md) |
| ver como a IA participou | [Uso de IA](uso-de-ia.md) |
| publicar | [Publicação](publicacao.md) |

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
