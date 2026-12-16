---
tags: [tecnico, seguranca]
status: decidido
atualizado: 2026-12-16
---

# Segurança

## Quem pode o quê

| | Visitante | Vendedor | Administrador |
|---|:-:|:-:|:-:|
| Ver uma proposta pelo link | sim | sim | sim |
| Ver negociações | não | as suas | todas |
| Cotar | não | pela base dele | por qualquer base |
| Mudar a configuração | não | não | sim |
| Criar e bloquear usuário | não | não | sim |
| Alterar cotação gravada | não | não | não |

Cada linha vale em três lugares: a tela não mostra, o servidor confere e **o banco recusa**. Os testes de permissão falam direto com o banco, sem passar pela tela.

## Decisões

- **A chave de serviço** só existe no servidor e só é usada para gravar cotação calculada e criar usuário, depois de conferir quem pede.
- **Cotação não é inserida pelo navegador.** Um vendedor logado que tente gravar um preço por fora é recusado, tanto na tabela quanto na função que o servidor usa.
- **Cada função do banco diz quem a executa.** Nenhuma nasce aberta: `gravar_cotacao` só para o servidor; `ver_proposta` e `registrar_acesso` para quem tem o link; as demais para quem entrou, e o RLS decide o resto.
- **A proposta não leva o celular nem o e-mail do cliente.** Quem recebe o link encaminhado não recebe o contato junto.
- **O link da proposta não vai para fora** no cabeçalho de referência quando o cliente clica no WhatsApp, e a página pede para não ser indexada.
- **Usuário bloqueado sai na hora**, mesmo com a sessão aberta: o perfil é conferido a cada página.
- **Cadastro público é desligado.** Só o administrador cria acesso.

## Limites conhecidos

- Quem tem o link da proposta vê a proposta. É assim de propósito, e ela mostra nome, veículo e placa.
- O limite de tentativas de login é o do próprio Supabase.
- Não há verificação em duas etapas.
- Quem tem o link consegue aumentar a contagem de acessos da proposta. Ela é só uma pista para o vendedor.

Encontrou um problema? Veja [SECURITY.md](../../SECURITY.md).
