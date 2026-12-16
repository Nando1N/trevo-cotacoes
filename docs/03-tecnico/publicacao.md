---
tags: [tecnico, publicacao]
status: vivo
atualizado: 2026-12-16
---

# Publicação

O app está em **https://trevo-cotacoes.vercel.app**, na Vercel. O banco é um projeto Supabase gratuito em São Paulo (`sa-east-1`).

## Como foi feito

1. Criar o projeto no Supabase e ligar a pasta a ele: `npx supabase link --project-ref <ref>`.
2. Aplicar o esquema: `npx supabase db push --remote`. Sem `--remote`, o comando vai para o banco local.
3. Mandar a configuração de login: `npx supabase config push --remote`. Ela desliga o cadastro público e pede senha de 8 caracteres.
4. Gravar as chaves num `.env.producao`, que o git ignora, e carregar: `npx tsx --env-file=.env.producao scripts/carregar.ts` e, se quiser o funil com exemplos, `scripts/demonstracao.ts`.
5. Na Vercel, ligar o projeto (`npx vercel link`) e criar três variáveis de produção: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` e `SUPABASE_SECRET_KEY`. As variáveis `SEED_*` não vão para lá.
6. Publicar: `npx vercel deploy --prod`. O `.vercelignore` impede que os preços, os segredos, a documentação e os testes subam.

A publicação é feita pela linha de comando. Um push no GitHub não publica sozinho.

## Conferido em 16/12/2026, de fora e sem login

- [x] os dois acessos entram, e o vendedor não abre a configuração
- [x] a Conferência mostra 10 de 10
- [x] uma venda inteira pelo celular, de 375 px, sem rolagem lateral
- [x] a proposta abre numa aba anônima de 360 px, sem o celular do cliente
- [x] o vendedor vê "Link aberto" depois que o cliente abre
- [x] sem login, as rotas do sistema mandam para a entrada
- [x] sem login, o banco recusa ler qualquer tabela e gravar cotação
- [x] o cadastro público está desligado
- [x] os cabeçalhos de segurança chegam na resposta

## Cuidados

- Projeto gratuito do Supabase pausa depois de uma semana parado. Abra o app antes de qualquer apresentação.
- O `site_url` do login aponta para o endereço local, porque o sistema não manda e-mail de login. Se um dia mandar, ele precisa apontar para o endereço publicado.
