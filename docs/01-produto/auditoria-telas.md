# Auditoria das telas: negociação, cotações e cadastros

> Revisão de experiência feita em 16/12/2026, na branch local `38-telas` (sobre a `36-redesenho`). O funil e a proposta estão na [auditoria de experiência](auditoria-ux.md), que é da outra frente.

## O que mudou

| Tela | Antes | Agora |
|---|---|---|
| Nova negociação e Editar | Grade simples, tipo do veículo em bolinhas, só o botão principal | Seções Cliente e Veículo com ícone e descrição, `*` discreto no obrigatório, ícone dentro dos campos, Carro, Moto e Caminhão como botões, quatro colunas no computador, Cancelar ao lado do botão principal, barra de ações presa embaixo no celular |
| Cotações | Tabela comum, situação em texto, "Mais antigas" e "Mais recentes" | Busca larga, Nova negociação à direita, cliente em destaque com veículo e ano, situação num selo com ícone, Ver detalhes, páginas numeradas com "Mostrando 1–25 de N". Lista estreita vira ficha |
| Negociação | Cartões sem hierarquia, histórico em lista | Cartões com ícone, os quatro números da cotação lado a lado, botões de envio com ícone, "Já enviei de outro jeito" em faixa verde-clara, dados do cliente com ícone em duas colunas e histórico em linha do tempo |
| Regionais e Bases | Lista de abrir e fechar | Lista à esquerda e cadastro escolhido à direita, escolha no endereço (`?id=`), estados e regionais em quadros que ficam verdes ao marcar. Bases tem busca e filtro Todas, Internas e Externas. Cancelar volta ao que estava salvo |

Nada mudou no banco, nas regras de preço, nas permissões, nas ações do servidor ou nos nomes dos campos. Os textos que os testes usam continuam iguais.

## Decisões

- **Sem rota nova.** As referências mostram Propostas, Clientes, Veículos, Relatórios, Filtros e número no formato "CQ-". Nada disso existe no sistema, e criar mudaria o produto. Ficou de fora.
- **Sem logo da montadora em Cotações.** O componente existe na outra frente, mas depende da biblioteca `simple-icons`, que precisa da aprovação do dono do projeto. No lugar, o ícone do tipo do veículo.
- **Sem menu ⋮ nas linhas.** Ele só repetiria Ver detalhes e Ver proposta. Ficou o atalho direto da proposta.
- **Lista que vira ficha pela largura da própria lista**, e não pela da tela (consulta de contêiner). Com o menu aberto num notebook de 1024 px, a tabela não cabia.
- **No celular, Regionais e Bases mostram uma coisa de cada vez**: a lista, ou o cadastro escolhido com o caminho de volta.

## Como foi conferido

- Tipos, lint, 239 testes de regra, 28 de banco e 26 de tela, todos passando.
- 7 telas × 9 larguras (360, 375, 390, 430, 768, 1024, 1280, 1440 e 1920 px) × 2 temas: axe sem violações, sem rolagem lateral e sem erro na página. As fotos ficam em `QA/EVIDENCE/telas`, fora do Git.
- O teste de guarda do CSS passou a ler todos os arquivos de `src/estilos/telas`.

## Pendências

| # | O quê | Por quê |
|---|---|---|
| 1 | Início, Cotar, Serviços, Adicionais, Planos, Tabelas, Usuários, Conferência e Entrar ainda no visual do redesenho, sem referência própria | Esperando as referências do dono do projeto |
| 2 | Aviso de alterações não salvas ao sair de um formulário | Muda o comportamento: precisa de aprovação |
| 3 | Logo da montadora em Cotações | Depende da `simple-icons` |

## Riscos

- **Merge:** `src/app/estilos.test.ts` também mudou na branch do funil. Na junção, vale a versão que lê a pasta inteira.
- **Prazo:** a entrega fecha em 17/12, às 19h. A `main` publicada já está conferida e pode ser entregue sem este redesenho.
