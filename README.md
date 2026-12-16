<h1 align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/imagens/marca/svg/horizontal/trevo-horizontal-fundo-escuro.svg">
    <img src="docs/imagens/marca/svg/horizontal/trevo-horizontal-fundo-claro.svg" width="360" alt="Trevo Proteção Veicular">
  </picture>
</h1>
<p align="center"><b>Do cliente à proposta, sem fazer conta.</b></p>
<p align="center">
  <a href="https://github.com/Nando1N/trevo-cotacoes/actions/workflows/testes.yml"><img src="https://github.com/Nando1N/trevo-cotacoes/actions/workflows/testes.yml/badge.svg" alt="Testes"></a>
</p>

O vendedor cadastra o cliente e o veículo, compara os planos com o preço da tabela certa e envia um link. O cliente abre no celular, sem login. O administrador muda preços, planos e equipe sem chamar ninguém do código.

![Demonstração: do cadastro à proposta aberta no celular](docs/imagens/demonstracao.webp)

**[Abrir o app](https://trevo-cotacoes.vercel.app)** · [Vídeo em alta](docs/imagens/demonstracao.mp4) · [Manual de como cotar](docs/01-produto/manual.md) · [Documentação](docs/000-inicio.md)

> A Trevo é uma marca fictícia, criada para um teste técnico. Pessoas e preços das imagens são inventados.

## As telas

| | |
|---|---|
| ![Início](docs/imagens/telas/inicio.webp)<br>**Início.** Quem chamar agora, e por quê | ![Nova negociação](docs/imagens/telas/nova-negociacao.webp)<br>**Nova negociação.** Cliente e veículo, com a FIPE preenchendo o valor |
| ![Planos](docs/imagens/telas/cotacao.webp)<br>**Cotador.** Planos lado a lado, cupom, adicionais e adesão | ![Negociação](docs/imagens/telas/enviar.webp)<br>**Negociação.** A cotação gravada, o envio e o histórico |
| ![Funil](docs/imagens/telas/funil.webp)<br>**Funil.** Anda sozinho quando a cotação sai e a proposta vai | ![Cotações](docs/imagens/telas/cotacoes.webp)<br>**Cotações.** Cada proposta com a situação do link |
| ![Regionais](docs/imagens/telas/regionais.webp)<br>**Configuração.** Lista à esquerda, cadastro à direita | ![Conferência](docs/imagens/telas/conferencia.webp)<br>**Conferência.** Os dez casos oficiais contra as tabelas do banco |
| ![Funil no tema escuro](docs/imagens/telas/funil-escuro.webp)<br>**Tema escuro.** Claro, escuro ou o do aparelho | ![Planos na configuração](docs/imagens/telas/planos-configuracao.webp)<br>**Planos.** O que cada um inclui, por regional |

<p align="center"><img src="docs/imagens/telas/proposta.webp" width="620" alt="Proposta com os dois planos, serviços, participação e contato do vendedor"></p>

## O que já funciona

- Cotação de carro, moto e caminhão, com regional, tabela vigente, faixa, adicionais, cupom e adesão combinada
- Busca FIPE que ajuda, mas não trava a venda quando cai
- Cotação que ninguém altera depois de gerada, nem o administrador
- Proposta pública que abre no celular e sai em PDF de uma página
- Funil com histórico, motivo de perda e próximo passo de cada negociação
- Configuração de regionais, bases, serviços, adicionais, planos, tabelas e usuários
- Reajuste por tabela nova, com data para começar
- Design system próprio, com tema claro e escuro, atalhos de teclado e telas de 320 px a monitor ultrawide
- Aviso antes de sair de um formulário com alterações não salvas
- Acessibilidade conferida pelo axe nas 22 telas, nos dois temas, no celular e no computador

## Como o preço não erra

- **O cálculo é separado de tudo.** [As 26 regras](docs/02-regras-de-negocio/regras.md) são funções puras em [`src/motor`](src/motor), em centavos inteiros.
- **O servidor calcula duas vezes**, na prévia e na hora de gravar. Se o preço mudou no meio, ele recusa e mostra o novo.
- **O banco protege o resultado.** Permissões e imutabilidade valem mesmo que uma tela tenha defeito.
- **Os casos oficiais rodam em três lugares**: nos testes, no banco local e na tela de Conferência.

## Testar o app publicado

Em https://trevo-cotacoes.vercel.app. Os acessos de teste, um de administrador e um de vendedor, foram enviados junto com a entrega e não ficam no repositório.

## Rodar pelo código

Precisa de Node 24 e Docker.

```bash
npm install
npm run banco              # sobe o Supabase local e aplica o esquema
cp .env.example .env.local # preencha com os dados que o comando acima mostrou
npm run carga              # carrega as tabelas e cria os dois acessos
npm run demonstracao       # opcional: funil com clientes inventados
npm run dev                # http://localhost:4350
```

A carga precisa do `dados.json` recebido no teste, na pasta `dados`. Ele tem os preços da operação e por isso [não está no repositório](dados/LEIA-ME.md). Sem ele, `npm test` roda com uma operação inventada e pula os casos oficiais.

| Comando | O que confere |
|---|---|
| `npm test` | regras, formatos e próximo passo |
| `npm run test:banco` | permissões e casos oficiais, no banco local |
| `npm run test:telas` | a venda e a administração no navegador |

## Documentação

A pasta [`docs`](docs/000-inicio.md) é um cofre do Obsidian e também se lê aqui. Está organizada do porquê ao como: [visão](docs/00-visao/o-negocio.md), [produto](docs/01-produto/produto.md), [as 26 regras](docs/02-regras-de-negocio/regras.md), [técnico](docs/03-tecnico/arquitetura.md), [padrões](docs/04-padroes/regras-para-ia.md), [decisões](docs/05-projeto/decisoes.md) e um [diário](docs/06-diario/diario.md) de cada dia de trabalho. O [`CLAUDE.md`](CLAUDE.md) carrega as regras do cofre em toda sessão de IA.

## In English

Trevo is a quoting system for vehicle protection sales, built for a technical test. A salesperson registers a client and a vehicle, compares plans priced from versioned tables, and sends a public proposal link. Quotes are immutable, money is stored in integer cents, and permissions are enforced by Postgres row level security. The brand, the people and the prices in the images are made up.

## Licença

[MIT](LICENSE).
