---
tags: [padrao, ia, fundamental]
status: vivo
atualizado: 2026-12-16
---


# Regras para quem programa aqui, gente ou IA

> O `CLAUDE.md` da raiz carrega esta nota em toda sessão. Se algo aqui ficou velho, corrija aqui, e não lá.

## Ritual de início de sessão

1. Leia o [estado atual](../00-visao/estado-atual.md) e a nota mais recente do [diário](../06-diario/diario.md).
2. Confira onde o código está: `git status`, `git log --oneline -5`, a branch atual e `gh issue list`.
3. Antes de mexer numa parte, leia a nota dela:

| Vai mexer em | Leia antes |
|---|---|
| `src/motor`, qualquer valor ou regra de preço | [as regras](../02-regras-de-negocio/regras.md) e a nota do tema |
| `supabase/migrations`, `src/banco` | [banco](../03-tecnico/banco.md) e [segurança](../03-tecnico/seguranca.md) |
| login, permissões, proposta pública | [segurança](../03-tecnico/seguranca.md) |
| telas e componentes | [produto](../01-produto/produto.md), [marca](../01-produto/marca.md), [design system](design-system.md) e [padrões de código](padroes-de-codigo.md) |
| fluxo de venda ou palavras da tela | [o negócio](../00-visao/o-negocio.md) e o [manual](../01-produto/manual.md) |
| publicação | [publicação](../03-tecnico/publicacao.md) |
| qualquer coisa | [lições aprendidas](licoes-aprendidas.md) |

## Ritual de fim de sessão

1. Escreva a nota do dia em `06-diario/AAAA-MM/AAAA-MM-DD.md`, com o [modelo](../_templates/diario.md). Se já existe, acrescente.
2. Atualize o [estado atual](../00-visao/estado-atual.md): o que mudou e qual é o próximo passo.
3. Mudou uma regra, uma decisão ou aprendeu algo caro? Atualize a nota dela, as [decisões](../05-projeto/decisoes.md) ou as [lições](licoes-aprendidas.md).
4. Commit e push. A pasta `docs/privado` nunca sobe.

## Regras que não se negociam

- **Preço só sai de `src/motor`.** Nenhuma tela soma, desconta ou arredonda.
- **Dinheiro é inteiro, em centavos.** Meio centavo sobe, com inteiros grandes. Data é `AAAA-MM-DD`, e "hoje" é o de São Paulo.
- **Cotação gravada não muda.** Nada de contornar o gatilho do banco.
- **O servidor calcula de novo ao gravar** e recusa se o valor mudou. O navegador nunca manda preço.
- **Toda ação do servidor confere quem pede**, e a mesma regra existe no banco.
- **A chave de serviço fica no servidor**, e só serve para gravar cotação calculada e criar usuário.
- **Todo botão faz alguma coisa.** Nada de tela de mentira ou dado fixo no código.
- **Toda tela funciona de 320 px a um monitor ultrawide**, com teclado e sem rolagem lateral.
- **Regra mudou? Teste e documentação mudam no mesmo PR.**

## O repositório é público

Nunca entram em commit:

- `dados/dados.json` e `dados/playbook.md`, que têm os preços da operação
- `.env.local`, `.env.producao` e qualquer chave ou senha
- o link pessoal do teste e qualquer dado de quem fez o teste
- `docs/privado`
- foto ou vídeo com preço real. Grave com `scripts/precos-de-exemplo.sql` no banco local, como explica `scripts/gravar.mjs`.

Antes de cada push, confira `git status` e o que está indo.

## Como o trabalho anda no GitHub

1. **Issue** com o problema de quem usa.
2. **Branch** com o número: `16-publicacao`.
3. **Commits pequenos**, em português e com letra minúscula, dizendo o que passou a acontecer ("reajustar uma tabela sem mexer na que está valendo"). O corpo diz o porquê. Todo commit tem o Claude como coautor.
4. **PR** com o modelo de `.github`: o que muda para quem usa, por que assim, como foi conferido e `Closes #N`.
5. **CI verde**, depois `gh pr merge N --merge`.

Nunca afirme num commit ou PR algo que não foi conferido.

## Comandos

| Para | Comando |
|---|---|
| subir o banco local | `npm run banco` (Docker) |
| carregar as tabelas | `npm run carga` |
| clientes de exemplo | `npm run demonstracao`, só com o banco vazio |
| zerar o banco local | `npx supabase db reset --local`, depois a carga |
| rodar o app | `npm run dev`, em http://localhost:4350 |
| regras | `npm test` |
| permissões e casos no banco | `npm run test:banco` |
| telas no navegador | `npm run test:telas` |
| tipos | `npm run tipos` |
| tipos do banco, depois de uma migração | `npx supabase gen types typescript --local > src/banco/tipos.ts` |
| fotos de conferência | `node --env-file=.env.local scripts/foto.mjs admin 320 /caminho` |

## Como escrever

- **Português do Brasil**, frases curtas, com as palavras de quem vende: "Link aberto", "Fora da tabela", sempre com o motivo.
- **Nada de jargão** na tela nem no manual.
- **Na documentação**, links relativos em markdown (`[nome](caminho.md)`), e não `[[nome]]`, porque o GitHub não entende o segundo.
- **Nota nova** usa um modelo de `_templates` e entra no [mapa](../000-inicio.md).

## Next.js 16

Esta versão muda coisas que a memória de uma IA pode não ter. Antes de usar uma API do Next, leia o guia em `node_modules/next/dist/docs/`. O antigo `middleware` aqui se chama `src/proxy.ts`.
