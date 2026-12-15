-- Quem pode o quê, decidido no banco. A tela só reflete.

create schema interno;
grant usage on schema interno to authenticated;

create function interno.tem_acesso() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.perfis where id = auth.uid() and ativo)
$$;

create function interno.e_administrador() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.perfis where id = auth.uid() and ativo and papel = 'administrador')
$$;

create function interno.minha_base() returns text
language sql stable security definer set search_path = '' as $$
  select base_id from public.perfis where id = auth.uid() and ativo
$$;

revoke execute on all functions in schema interno from public;
grant execute on all functions in schema interno to authenticated;

-- Começa tudo fechado, e cada tabela abre só o que precisa.
revoke all on all tables in schema public from anon, authenticated;
revoke execute on all functions in schema public from public, anon, authenticated;
alter default privileges in schema public revoke execute on functions from public, anon, authenticated;
grant all on all tables in schema public to service_role;

-- Configuração: quem tem acesso lê, só administrador muda.
do $$
declare t text;
begin
  foreach t in array array[
    'regionais', 'regional_ufs', 'bases', 'base_regionais', 'categorias', 'servicos', 'adicionais', 'planos',
    'plano_regionais', 'plano_servicos', 'plano_adicionais', 'listas_de_veiculos', 'veiculo_marcas', 'tabelas',
    'faixas', 'faixa_mensalidades'
  ] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('grant select on public.%I to authenticated', t);
    execute format('create policy "le quem tem acesso" on public.%I for select to authenticated
      using ((select interno.tem_acesso()))', t);
    -- Categorias e listas de veículos vêm da carga e não têm tela de edição.
    if t not in ('categorias', 'listas_de_veiculos', 'veiculo_marcas') then
      execute format('grant insert, update, delete on public.%I to authenticated', t);
      execute format('create policy "administrador inclui" on public.%I for insert to authenticated
        with check ((select interno.e_administrador()))', t);
      execute format('create policy "administrador altera" on public.%I for update to authenticated
        using ((select interno.e_administrador())) with check ((select interno.e_administrador()))', t);
      execute format('create policy "administrador apaga" on public.%I for delete to authenticated
        using ((select interno.e_administrador()))', t);
    end if;
  end loop;
end $$;

alter table casos_de_conferencia enable row level security;
grant select on casos_de_conferencia to authenticated;
create policy "administrador confere" on casos_de_conferencia for select to authenticated
  using ((select interno.e_administrador()));

-- Perfis: cada um vê o seu. Criar e mudar papel passa pelo servidor, nunca pelo navegador.
alter table perfis enable row level security;
grant select on perfis to authenticated;
create policy "ve o proprio perfil" on perfis for select to authenticated
  using (id = (select auth.uid()) or (select interno.e_administrador()));

alter table negociacoes enable row level security;
grant select on negociacoes to authenticated;
grant insert (vendedor_id, base_id, cliente_nome, cliente_celular, cliente_email, placa, tipo, marca, modelo,
  ano_modelo, valor_fipe_centavos, uf) on negociacoes to authenticated;
-- Dono e base não mudam depois: a negociação não pula de um vendedor para outro por fora.
grant update (etapa, motivo_perda, cliente_nome, cliente_celular, cliente_email, placa, tipo, marca, modelo,
  ano_modelo, valor_fipe_centavos, uf) on negociacoes to authenticated;
create policy "ve as suas" on negociacoes for select to authenticated
  using ((vendedor_id = (select auth.uid()) and (select interno.tem_acesso())) or (select interno.e_administrador()));
create policy "abre em seu nome" on negociacoes for insert to authenticated
  with check (vendedor_id = (select auth.uid()) and (select interno.tem_acesso())
    and (base_id = (select interno.minha_base()) or (select interno.e_administrador())));
create policy "muda as suas" on negociacoes for update to authenticated
  using ((vendedor_id = (select auth.uid()) and (select interno.tem_acesso())) or (select interno.e_administrador()))
  with check ((vendedor_id = (select auth.uid()) and (select interno.tem_acesso())) or (select interno.e_administrador()));

-- O que pende da negociação segue a permissão dela. Ninguém grava cotação direto: só o servidor, depois de calcular.
alter table negociacao_historico enable row level security;
grant select on negociacao_historico to authenticated;
create policy "segue a negociacao" on negociacao_historico for select to authenticated
  using (exists (select 1 from negociacoes n where n.id = negociacao_id));

alter table cotacoes enable row level security;
grant select on cotacoes to authenticated;
create policy "segue a negociacao" on cotacoes for select to authenticated
  using (exists (select 1 from negociacoes n where n.id = negociacao_id));

alter table proposta_situacao enable row level security;
grant select on proposta_situacao to authenticated;
create policy "segue a cotacao" on proposta_situacao for select to authenticated
  using (exists (select 1 from cotacoes c where c.id = cotacao_id));
