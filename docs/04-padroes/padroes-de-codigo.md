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

## Formulários

- **Máscara enquanto se digita** com `CampoComMascara` (celular, placa, ano) e `Dinheiro` (reais). A máscara só ajuda: o servidor confere tudo de novo com zod.
- **Lista com busca** com `CampoDeBusca`, e não `<datalist>` nem `<select>` comprido: filtra sem acento, cada palavra vale separada, a sigla acha o estado, e funciona com setas, Enter e Esc.
- **Erro no campo certo:** a ação responde `{ erro, campo }`, com o `name` do campo. O formulário marca o campo, leva o cursor até ele e liga a mensagem ao campo para o leitor de tela.
- **Opcional se escreve no rótulo** ("E-mail (opcional)"). O resto é obrigatório, com `required` na tela e a mesma regra no servidor.

## Comentários

Só para o que o código não deixa claro: a regra de negócio por trás (`// R15`), uma armadilha, um porquê. Nunca histórico ("antes era assim") nem explicação de aparência.

## Testes

- Regra nova ou mudada: teste nas bordas em `src/motor/regras.test.ts`, no grupo do tema.
- Permissão nova: teste em `src/banco/permissoes.banco.test.ts`, falando direto com o banco.
- Os dez casos oficiais nunca podem parar de bater.
