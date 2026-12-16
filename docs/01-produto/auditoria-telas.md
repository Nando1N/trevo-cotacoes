# Auditoria das telas: negociação, cotações e cadastros

> Revisão de experiência feita em 16/12/2026, na branch local `38-telas` (sobre a `36-redesenho`). O funil e a proposta estão na [auditoria de experiência](auditoria-ux.md), que é da outra frente.

## O que mudou

| Tela | Antes | Agora |
|---|---|---|
| Nova negociação e Editar | Grade simples, tipo do veículo em bolinhas, só o botão principal | Seções Cliente e Veículo com ícone e descrição, `*` discreto no obrigatório, ícone dentro dos campos, Carro, Moto e Caminhão como botões, quatro colunas no computador, Cancelar ao lado do botão principal, barra de ações presa embaixo no celular |
| Cotações | Tabela comum, situação em texto, "Mais antigas" e "Mais recentes" | Busca larga, Nova negociação à direita, cliente em destaque com veículo e ano, situação num selo com ícone, Ver detalhes, páginas numeradas com "Mostrando 1–25 de N". Lista estreita vira ficha |
| Negociação | Cartões sem hierarquia, histórico em lista | Cartões com ícone, os quatro números da cotação lado a lado, botões de envio com ícone, "Já enviei de outro jeito" em faixa verde-clara, dados do cliente com ícone em duas colunas e histórico em linha do tempo |
| Regionais e Bases | Lista de abrir e fechar | Lista à esquerda e cadastro escolhido à direita, escolha no endereço (`?id=`), estados e regionais em quadros que ficam verdes ao marcar. Bases tem busca e filtro Todas, Internas e Externas. Cancelar volta ao que estava salvo |
| Serviços, Adicionais e Usuários | Lista de abrir e fechar | O mesmo molde de lista e cadastro. Serviços tem filtro por tipo e avisa quando não está em nenhum plano. Adicionais mostra o preço por mês no selo. Usuários tem busca e as iniciais da pessoa |
| Planos e Tabelas | Lista simples | Um cartão por plano, com o resumo dos serviços. Em Tabelas, um cartão por regional com a tabela em uso em destaque. A página do plano e a da tabela ganharam a trilha, o cabeçalho e cartões com ícone |
| Início | Números soltos e lista de próximos passos | Os três números do dia em cartões e cada próximo passo com o ícone dele. O mais urgente (fechar a venda) aparece em âmbar |
| Cotar, Editar e Conferência | Título simples | Trilha "Funil › cliente › Planos", cabeçalho, "Corrigir veículo" com ícone. A Conferência separa os casos oficiais de "Conferir outros casos" em cartões |
| Todos os formulários de criar e editar | Saía da tela sem aviso | Quem mudou um campo e não salvou é avisado antes de sair: o navegador pergunta ao fechar ou recarregar, e um link do sistema pede confirmação. Cancelar, salvar e desfazer liberam a saída |

Nada mudou no banco, nas regras de preço, nas permissões, nas ações do servidor ou nos nomes dos campos. Os textos que os testes usam continuam iguais. Dois testes de tela (`configuracao.spec.ts` e `formularios.spec.ts`) mudaram só o caminho até o campo, porque o cadastro saiu da lista de abrir e fechar e foi para o detalhe. O que eles conferem é o mesmo.

## Decisões

- **Sem rota nova.** As referências mostram Propostas, Clientes, Veículos, Relatórios, Filtros e número no formato "CQ-". Nada disso existe no sistema, e criar mudaria o produto. Ficou de fora.
- **Sem logo da montadora em Cotações.** O componente existe na outra frente, mas depende da biblioteca `simple-icons`, que precisa da aprovação do dono do projeto. No lugar, o ícone do tipo do veículo.
- **Sem menu ⋮ nas linhas.** Ele só repetiria Ver detalhes e Ver proposta. Ficou o atalho direto da proposta.
- **Lista que vira ficha pela largura da própria lista**, e não pela da tela (consulta de contêiner). Com o menu aberto num notebook de 1024 px, a tabela não cabia.
- **No celular, as telas de lista e cadastro mostram uma coisa de cada vez**: a lista, ou o cadastro escolhido com o caminho de volta.
- **O aviso ao sair vale para todo formulário com Cancelar**, que são exatamente os de criar e editar, e para as datas da tabela. O login, o excluir e o duplicar não perguntam. A pergunta é a do navegador, que o leitor de tela anuncia e o teclado responde.
- **O login continua sempre claro**, como decidido no redesenho. Já estava no padrão e passou no axe.

## Como foi conferido

- Tipos, lint, 245 testes de regra, 28 de banco e 27 de tela, todos passando. O teste de tela novo cobre o aviso ao sair: desistir, cancelar e sair sem salvar.
- Primeiras telas: 7 telas × 9 larguras (360, 375, 390, 430, 768, 1024, 1280, 1440 e 1920 px) × 2 temas. Telas seguintes: Início, Serviços, Adicionais, Usuários, Planos, Tabelas, Conferência e Cotar × 5 larguras (360, 768, 1024, 1440 e 1920 px) × 2 temas. Mais Entrar e a página que não existe, em 390 e 1440 px. Em todas, axe sem violações, sem rolagem lateral e sem erro na página. As fotos ficam em `QA/EVIDENCE/telas`, fora do Git.
- O teste de guarda do CSS passou a ler todos os arquivos de `src/estilos/telas`.

## Pendências

| # | O quê | Por quê |
|---|---|---|
| 1 | Logo da montadora em Cotações | Depende da `simple-icons`, que precisa da aprovação do dono do projeto |
| 2 | O aviso ao sair não pega o botão Voltar do navegador dentro do sistema | O navegador não deixa segurar essa saída sem truques que quebram o histórico |

## Riscos

- **Merge:** `src/app/estilos.test.ts` também mudou na branch do funil. Na junção, vale a versão que lê a pasta inteira.
- **Prazo:** a entrega fecha em 17/12, às 19h. A `main` publicada já está conferida e pode ser entregue sem este redesenho.
