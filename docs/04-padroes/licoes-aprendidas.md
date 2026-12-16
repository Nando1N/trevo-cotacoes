---
tags: [padrao, licoes]
status: vivo
atualizado: 2026-12-16
---


# Lições aprendidas

> O que custou tempo para descobrir. Antes de repetir um erro, procure aqui. Aprendeu algo novo e caro? Acrescente.

## Produto e regras

- **Reler a regra antes de escrever a tela.** O preço do adicional mudava no cadastro e não fazia efeito, porque a R19 usa o preço do plano. Agora a mudança acompanha os planos ([decisões](../05-projeto/decisoes.md)).
- **A frase do manual é a frase da tela.** Quem procura a mensagem que viu precisa encontrar a mesma.
- **Gerar o arquivo de verdade.** O PDF da proposta saía em duas páginas, e isso só apareceu imprimindo.

## Testes

- **Quando um teste falha, suspeite também do teste.** Um teste de permissão falhou porque repetia o celular do cliente em outro campo. O sistema estava certo.
- **Teste que grava no banco deixa rastro.** Um retrato incompleto quebrou a tela de cotações. Teste grava dado completo, e o banco local se zera antes das fotos.
- **Fotos e vídeo só com preço inventado.** `scripts/precos-de-exemplo.sql` troca os preços, e `npm run carga` volta.
- **Transição de cor engana o teste.** O teste de tema mediu o fundo no meio de uma transição do `body` e falhou. Transição só nos componentes, e medida depois de animação usa `expect.poll`.

## Ferramentas

- **ESLint do React 19** reclama de `setState` dentro de efeito. A função que só calcula vai para fora do componente.
- **`npx tsc`** reclama de `.next/dev/types` depois de rota nova. Use `npm run tipos`.
- **Desligar o cadastro público** no Supabase local desligou o login por e-mail junto. O `config.jsonc` liga os dois de propósito.
- **Link no Obsidian e no GitHub:** só o link relativo em markdown funciona nos dois.

## Windows

- O terminal recusa comandos muito longos. Escreva um script num arquivo e rode o arquivo.
- No Git Bash, um argumento que começa com `/` vira caminho do Windows. Use `MSYS_NO_PATHCONV=1` antes.
- O Vitest se perde com o caminho em letra minúscula (`c:/`). Entre na pasta com `C:/`.

## Supabase hospedado

- **Função nova nasce executável por todo mundo.** O Postgres dá `EXECUTE` a `PUBLIC`, e `alter default privileges ... in schema public revoke` não desfaz esse padrão global. Toda função se fecha com `revoke ... from public, anon, authenticated` e abre com `grant` só para quem usa, e o teste de banco chama cada uma sem login.
- **`supabase link` grava a versão da nuvem em `supabase/.temp`.** Se o `start` local pedir uma imagem que não existe (`postgrest:v17.1`), tire o `rest-version` do caminho só durante o `start`.
- **O Windows reserva faixas de porta** que mudam a cada reinício (`netsh int ipv4 show excludedportrange protocol=tcp`). Se o banco local não subir por porta, use outra só na sua máquina e não faça commit dela.

- **O limite de dois projetos gratuitos é por pessoa**, somando todas as organizações em que ela é dona ou administradora. Criar outra organização na mesma conta não resolve. Projeto pausado não conta.
- **A linha de comando percebe quando é uma IA** e recusa abrir o login por ela. A pessoa entra no próprio terminal. Mudança no projeto hospedado pede `--yes`, que só se usa com a autorização explícita do dono.
- Projeto gratuito pausa depois de uma semana parado.
- **`db push` e `config push` vão para o banco local** se não tiverem `--remote`, mesmo com a pasta ligada a um projeto.

## Vercel

- **`vercel link` mexe em arquivos locais:** acrescenta um token ao `.env.local` e linhas ao `.gitignore`. Confira os dois depois.
- **Sem `.vercelignore`, a pasta inteira sobe**, inclusive arquivos que o git ignora. O `.vercelignore` deste projeto deixa de fora os preços, os segredos e a documentação.
