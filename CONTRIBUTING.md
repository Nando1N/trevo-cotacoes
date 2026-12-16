# Como contribuir

1. Abra uma issue com o problema de quem usa, antes da solução.
2. Crie uma branch com o número dela: `12-nome-curto`.
3. Faça commits pequenos, em português, dizendo o que passou a acontecer.
4. No PR, responda: o que muda para quem usa, por que assim, como foi conferido.

Antes de pedir revisão: `npm run lint`, `npm run tipos` e `npm test`. Mudou o banco? `npm run test:banco`. Mudou tela? `npm run test:telas` e uma olhada em 320 px.

Mudou uma regra de preço? O teste dela e [docs/regras/regras.md](docs/02-regras-de-negocio/regras.md) vão no mesmo PR.
