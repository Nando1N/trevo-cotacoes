---
tags: [diario, referencia]
status: vivo
atualizado: 2026-12-16
---


# Como funciona o diário

O diário guarda, dia a dia, o que foi feito e onde parou. É o que deixa qualquer pessoa, ou qualquer sessão nova do Claude, continuar sem perguntar.

```
06-diario/
├── diario.md         índice: onde estamos e links para cada dia
├── como-funciona.md  esta nota
└── 2026-12/
    ├── 2026-12-15.md um arquivo por dia de trabalho
    └── 2026-12-16.md
```

## Regras

- **Uma pasta por mês** (`AAAA-MM`) e **um arquivo por dia** (`AAAA-MM-DD.md`).
- O índice tem só o resumo e os links. O detalhe fica no dia.
- Escreve-se **no fim de cada sessão**, pelo [modelo](../_templates/diario.md). No Obsidian, o botão de nota diária já cria o arquivo no lugar certo com o modelo.
- O dia termina com **onde parou** e **próximo passo**. É a primeira coisa que a próxima sessão lê.
- Fatos, não opinião. Diga o que foi conferido e como.
