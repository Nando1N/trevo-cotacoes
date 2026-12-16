---
tags: [produto, marca]
status: decidido
atualizado: 2026-12-16
---

# A marca

**Trevo Proteção Veicular.** O símbolo é um trevo de quatro pétalas, desenhado simétrico. Ele não se redesenha, não estica e não leva sombra nem degradê.

<img src="../imagens/simbolo.svg" width="110" alt="Símbolo da Trevo: um trevo de quatro pétalas">

O kit completo está em [imagens/marca](../imagens/marca), com SVG em seis versões e cinco formatos, favicon e a folha da marca. No código, a marca sai de `src/componentes/marca.tsx`: `Simbolo`, `Marca` (símbolo e nome) e `MarcaCompleta` (com "Proteção Veicular").

<img src="../imagens/marca/folha-da-marca.png" alt="Folha da marca: versões, cores e ícones">

## Cores

| Cor | Código | Onde |
|---|---|---|
| Forest Green | `#065F46` | marca, ação principal |
| Emerald | `#0A7A5B` | hover e destaque |
| Soft Mint | `#E6F5EE` | item atual, fundo de selo |
| Warm White | `#F6F7F5` | fundo da página |
| Graphite | `#202824` | texto |
| Muted Gray | `#8B9491` | apoio e bordas |
| Deep Forest | `#043D2E` | ação pressionada, verde mais fundo |

No tema escuro, o verde vira `#34D399` para manter o contraste. Os papéis de cada cor (fundo, texto, primária) estão no [Design System](../04-padroes/design-system.md).

## Letra

Inter numa família só, do título ao número. "Trevo" em Inter Bold e "Proteção Veicular" em Inter Medium.

## Onde a marca nova já está

- logo do menu, do login, da proposta e das páginas de erro
- favicon, ícone do celular e imagem de compartilhamento
- a página `/configuracao/design-system`

As outras telas ainda usam o verde placa `#00694B` e a letra Overpass. Elas mudam na etapa de redesenho, que espera aprovação.

## Como ela fala

Frases curtas, com a palavra que o vendedor usa. "Link aberto", e não "visualizado". "Fora da tabela", e sempre com o motivo.

Veja também [Produto](produto.md) e [Design System](../04-padroes/design-system.md).
