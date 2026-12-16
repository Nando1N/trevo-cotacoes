---
tags: [projeto, ia]
status: vivo
atualizado: 2026-12-16
---

# Uso de IA

O teste pede que o sistema seja construído com IA. Esta página conta como foi, sem enfeite.

## Quem fez o quê

- **Claude (Claude Code)** leu o material, propôs a arquitetura, escreveu o código, os testes e esta documentação, e conferiu as telas. Está como coautor em todos os commits.
- **ChatGPT** recebeu o manual e as regras e criticou o plano antes de o código começar.
- **Nando** definiu o objetivo e o nível de acabamento, o fluxo com issues, branches e PRs, a documentação no Obsidian e a revisão do plano por uma segunda IA. A entrega só sai com a aprovação de Nando.

## O método

1. **Regras antes de telas.** O motor nasceu primeiro, com os dez casos oficiais e testes de borda para cada grupo de regras.
2. **Uma issue por vez**, com branch e PR. O PR diz o que muda para quem usa, por que assim e como foi conferido.
3. **Conferir olhando.** Cada tela foi fotografada em 320 e 1440 px, e o script acusa rolagem lateral.
4. **O resultado da IA não é prova.** Prova é teste, foto ou consulta.

## O que a segunda opinião mudou

| Sugestão do ChatGPT | O que foi feito |
|---|---|
| separar prévia de gravação e recusar se o preço mudou | aceito |
| dizer "primeiro acesso", e não "cliente leu" | aceito |
| mostrar esperado, obtido e diferença na conferência | aceito |
| cortar painel sofisticado e editor da lista de veículos | aceito |
| trocar a paleta e abandonar o Obsidian | recusado. A placa de estrada dá identidade, e o cofre é só uma pasta de texto |

## O que deu errado no caminho

- **O preço do adicional não fazia efeito.** A tela de cadastro salvava, e a cotação usava o preço do plano. Apareceu ao reler a R19 antes de escrever a tela, e virou função no banco e teste.
- **O PDF saía em duas páginas.** Só apareceu ao gerar o arquivo de verdade.
- **Um teste de permissão falhou por culpa do próprio teste**, que repetia o celular do cliente em outro campo. O sistema estava certo, e o dado do teste foi corrigido.
- **Desligar o cadastro público desligou também o login por e-mail** no ambiente local. Corrigido na configuração.

## A memória entre sessões

Uma IA não lembra da conversa anterior. Por isso o projeto lembra por ela: as regras, as lições e o diário ficam no cofre, e o `CLAUDE.md` os carrega no começo de cada sessão. No fim de cada uma, o diário e o [estado atual](../00-visao/estado-atual.md) são atualizados.

## Para continuar com IA

As instruções que valem para qualquer agente estão em [`AGENTS.md`](../../AGENTS.md).
