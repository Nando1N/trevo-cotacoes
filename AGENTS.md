# Trevo: regras para quem programa aqui, gente ou IA

Leia antes [docs/tecnico/arquitetura.md](docs/tecnico/arquitetura.md) e [docs/regras/regras.md](docs/regras/regras.md).

- **Preço só sai de `src/motor`.** Nenhuma tela soma, desconta ou arredonda.
- **Dinheiro é inteiro, em centavos.** Data é `AAAA-MM-DD`, e "hoje" é o de São Paulo.
- **Cotação gravada não muda.** Nada de contornar o gatilho do banco.
- **Toda ação do servidor confere quem pede**, e a regra de acesso existe também no banco.
- **A chave de serviço fica no servidor.** `dados.json`, `.env.local` e senha nunca entram em commit.
- **Esquema muda por migração nova.** Depois, gere os tipos de novo.
- **Nomes do negócio em português**, como em [docs/negocio/o-negocio.md](docs/negocio/o-negocio.md).
- **Tela nova funciona em 320 px, com teclado e sem rolagem lateral.**
- Regra mudou? Teste e documentação mudam no mesmo PR.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
