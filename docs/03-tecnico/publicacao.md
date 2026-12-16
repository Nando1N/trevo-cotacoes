---
tags: [tecnico, publicacao]
status: vivo
atualizado: 2026-12-16
---

# Publicação

O app roda na Vercel e o banco no Supabase.

1. Criar um projeto no Supabase e desligar o cadastro público em **Authentication > Sign In / Providers**.
2. Aplicar o esquema: `npx supabase link` e `npx supabase db push`.
3. Preencher um arquivo de ambiente com os dados desse projeto e rodar `npm run carga`. Se quiser o funil com exemplos, `npm run demonstracao`.
4. Na Vercel, importar o repositório e criar três variáveis: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` e `SUPABASE_SECRET_KEY`. As variáveis `SEED_*` não vão para lá.

## Conferir depois de publicar

- [ ] o app abre numa aba anônima e os dois acessos entram
- [ ] a Conferência mostra 10 de 10
- [ ] do cliente à proposta, no celular
- [ ] a proposta abre sem login
- [ ] `/configuracao/tabelas` sem login volta para a entrada
