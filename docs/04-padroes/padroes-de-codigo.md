---
tags: [padrao, tecnico]
status: decidido
atualizado: 2026-12-16
---


# Padrões de código

## Nomes

- **Negócio em português**, igual ao arquivo recebido e às [palavras do negócio](../00-visao/o-negocio.md): `negociacoes`, `cotacoes`, `faixa_mensalidades`, `proximoPasso`.
- **Funções dizem o que fazem**: `cotar`, `montarRetrato`, `situacaoDaProposta`.
- Arquivos em minúsculo, com hífen.

## Camadas

| Camada | Pode | Não pode |
|---|---|---|
| `src/motor` | calcular, a partir do pedido e da configuração | ler banco, relógio ou tela |
| `src/cotacao` | ligar o motor ao sistema | desenhar tela |
| `src/banco` | criar os três clientes do Supabase | ter regra de negócio |
| páginas e ações | conferir quem pede e chamar as camadas | calcular preço |
| componentes | mostrar e coletar | decidir permissão |

## Banco

- Toda mudança é uma **migração nova** em `supabase/migrations`. Migração antiga não se edita.
- Regra que não pode quebrar vira **restrição do banco** (`check`, `unique`, `exclude`, gatilho), e não só validação na tela.
- Toda tabela nova nasce com RLS ligado e uma política por perfil.

## Telas

- CSS puro, com as variáveis de `globals.css`. Nenhuma biblioteca de interface.
- Formulário funciona sem JavaScript quando der, e todo campo tem rótulo.
- Erro aparece perto do campo, com o que fazer.
- Teste de tela para todo fluxo novo, em `telas/`.

## Cores, tema e atalhos

- **Nenhuma cor solta nas telas.** Toda cor é uma variável de `globals.css`, escrita com `light-dark(claro, escuro)`. Cor nova vira variável antes de ser usada.
- **Verde como fundo ou como letra:** `--placa` é o verde cheio (botão, menu). `--placa-texto` é o verde de link e destaque, mais claro no tema escuro para ter contraste. A letra sobre o verde cheio é `--sobre-placa`.
- **O tema** (claro, escuro ou automático) fica no cookie `tema`. O layout da área logada lê o cookie e põe `data-tema`, e o CSS troca o `color-scheme`. Por isso a tela abre na cor certa, sem piscar. O login e a proposta do cliente não têm `data-tema` e ficam sempre claros.
- **Atalhos** moram em `componentes/atalhos.tsx`, e a lista abre com `?`. As letras não valem dentro de um campo. Ctrl+Enter só envia o formulário que tem um único botão de enviar, para nunca apertar "Excluir" por engano.

## Formulários

- **Máscara enquanto se digita** com `CampoComMascara` (celular, placa, ano) e `Dinheiro` (reais). A máscara só ajuda: o servidor confere tudo de novo com zod.
- **Lista com busca** com `CampoDeBusca`, e não `<datalist>` nem `<select>` comprido: filtra sem acento, cada palavra vale separada, a sigla acha o estado, e funciona com setas, Enter e Esc.
- **Erro no campo certo:** a ação responde `{ erro, campo }`, com o `name` do campo. O formulário marca o campo, leva o cursor até ele e liga a mensagem ao campo para o leitor de tela.
- **Formulário comprido vira passos no celular** com `PassoAPasso`: abaixo de 760 px aparece um bloco por vez, e "Continuar" só avança com os campos do passo certos. No computador fica tudo junto.
- **Lista longa não cresce sem fim:** o funil mostra 10 fichas por coluna (`POR_VEZ`), com "Mostrar mais" e o total à vista, e tem busca. O Histórico é paginado no servidor.
- **Opcional se escreve no rótulo** ("E-mail (opcional)"). O resto é obrigatório, com `required` na tela e a mesma regra no servidor.

## Comentários

Só para o que o código não deixa claro: a regra de negócio por trás (`// R15`), uma armadilha, um porquê. Nunca histórico ("antes era assim") nem explicação de aparência.

## Testes

- Regra nova ou mudada: teste nas bordas em `src/motor/regras.test.ts`, no grupo do tema.
- Permissão nova: teste em `src/banco/permissoes.banco.test.ts`, falando direto com o banco.
- Os dez casos oficiais nunca podem parar de bater.
