-- Tudo o que o motor precisa, numa consulta só: um retrato coerente da configuração,
-- mesmo que o administrador esteja salvando no mesmo instante. Só traz a marca pedida.
create function dados_do_motor(p_marca text) returns jsonb
language sql stable security invoker set search_path = '' as $$
  select jsonb_build_object(
    'regionais', (select coalesce(jsonb_agg(jsonb_build_object('id', r.id, 'nome', r.nome, 'ufs',
        (select coalesce(jsonb_agg(u.uf order by u.uf), '[]') from public.regional_ufs u where u.regional_id = r.id))), '[]')
      from public.regionais r),
    'bases', (select coalesce(jsonb_agg(jsonb_build_object('id', b.id, 'nome', b.nome, 'regionais',
        (select coalesce(jsonb_agg(br.regional_id), '[]') from public.base_regionais br where br.base_id = b.id))), '[]')
      from public.bases b),
    'categorias', (select coalesce(jsonb_agg(to_jsonb(c)), '[]') from public.categorias c),
    'servicos', (select coalesce(jsonb_agg(to_jsonb(s)), '[]') from public.servicos s),
    'adicionais', (select coalesce(jsonb_agg(to_jsonb(a)), '[]') from public.adicionais a),
    'planos', (select coalesce(jsonb_agg(jsonb_build_object(
        'id', p.id, 'nome', p.nome, 'descricao', p.descricao, 'ordem', p.ordem,
        'regionais', (select coalesce(jsonb_agg(pr.regional_id), '[]') from public.plano_regionais pr where pr.plano_id = p.id),
        'composicao', (select coalesce(jsonb_object_agg(pr.regional_id, jsonb_build_object(
            'servicos', (select coalesce(jsonb_agg(jsonb_build_object('servico', ps.servico_id, 'detalhe', ps.detalhe) order by ps.ordem), '[]')
              from public.plano_servicos ps where ps.plano_id = p.id and ps.regional_id = pr.regional_id),
            'adicionais', (select coalesce(jsonb_agg(jsonb_build_object('adicional', pa.adicional_id, 'preco_centavos', pa.preco_centavos) order by pa.ordem), '[]')
              from public.plano_adicionais pa where pa.plano_id = p.id and pa.regional_id = pr.regional_id))), '{}')
          from public.plano_regionais pr where pr.plano_id = p.id))), '[]')
      from public.planos p),
    'tabelas', (select coalesce(jsonb_agg(jsonb_build_object(
        'id', t.id, 'nome', t.nome, 'regional', t.regional_id, 'vigente_de', t.vigente_de, 'vigente_ate', t.vigente_ate,
        'adesao_padrao_centavos', t.adesao_padrao_centavos, 'lista_de_veiculos', t.lista_id,
        'faixas', (select coalesce(jsonb_agg(jsonb_build_object(
            'categoria', f.categoria_id, 'fipe_de_centavos', f.fipe_de_centavos, 'fipe_ate_centavos', f.fipe_ate_centavos,
            'adesao_centavos', f.adesao_centavos, 'cobra_rastreador', f.cobra_rastreador,
            'participacao', case when f.participacao_bps is null
              then jsonb_build_object('tipo', 'fixa', 'centavos', f.participacao_centavos)
              else jsonb_build_object('tipo', 'percentual', 'bps', f.participacao_bps) end,
            'mensalidades', (select coalesce(jsonb_object_agg(m.plano_id, m.mensalidade_centavos), '{}')
              from public.faixa_mensalidades m where m.faixa_id = f.id)) order by f.fipe_de_centavos), '[]')
          from public.faixas f where f.tabela_id = t.id))), '[]')
      from public.tabelas t),
    'listas_de_veiculos', (select coalesce(jsonb_object_agg(l.lista_id, l.categorias), '{}') from (
        select v.lista_id, jsonb_object_agg(v.categoria_id, jsonb_build_array(jsonb_build_object(
          'marca', v.marca, 'ano_minimo', v.ano_minimo, 'familias', v.familias, 'versoes', v.versoes))) as categorias
        from public.veiculo_marcas v where v.marca_normalizada = p_marca group by v.lista_id) l)
  )
$$;

-- Grava o retrato e anda o funil juntos. Só o servidor chama, depois de calcular.
create function gravar_cotacao(p_negociacao uuid, p_autor uuid, p_status text, p_data date, p_valida_ate date, p_retrato jsonb)
returns table (id uuid, numero bigint, token text)
language plpgsql security definer set search_path = '' as $$
declare c public.cotacoes;
begin
  insert into public.cotacoes (negociacao_id, criada_por, status, data_da_cotacao, valida_ate, retrato)
    values (p_negociacao, p_autor, p_status, p_data, p_valida_ate, p_retrato) returning * into c;
  insert into public.proposta_situacao (cotacao_id) values (c.id);
  insert into public.negociacao_historico (negociacao_id, autor_id, evento, detalhe)
    values (p_negociacao, p_autor, 'cotacao', lpad(c.numero::text, 6, '0'));
  update public.negociacoes n set etapa = case when n.etapa = 'novo_lead' then 'cotacao' else n.etapa end
    where n.id = p_negociacao;
  return query select c.id, c.numero, c.token;
end $$;
grant execute on function gravar_cotacao to service_role;

-- O vendedor mandou a proposta: anota e anda o funil.
create function marcar_proposta_enviada(p_cotacao uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare v_negociacao uuid;
begin
  select n.id into v_negociacao from public.cotacoes c join public.negociacoes n on n.id = c.negociacao_id
    where c.id = p_cotacao and c.status = 'ok'
      and ((n.vendedor_id = auth.uid() and interno.tem_acesso()) or interno.e_administrador());
  if v_negociacao is null then raise exception 'Proposta não encontrada.' using errcode = 'P0001'; end if;
  update public.proposta_situacao set enviada_em = now() where cotacao_id = p_cotacao and enviada_em is null;
  if found then
    insert into public.negociacao_historico (negociacao_id, autor_id, evento) values (v_negociacao, auth.uid(), 'enviada');
  end if;
  update public.negociacoes set etapa = 'em_negociacao' where id = v_negociacao and etapa in ('novo_lead', 'cotacao');
end $$;

-- A proposta pública. Quem tem o link vê a proposta, e não o contato do cliente.
create function ver_proposta(p_token text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('numero', c.numero, 'criada_em', c.criada_em, 'valida_ate', c.valida_ate,
      'retrato', c.retrato #- '{cliente,celular}' #- '{cliente,email}')
    from public.cotacoes c where c.token = p_token and c.status = 'ok'
$$;

create function registrar_acesso(p_token text) returns void
language plpgsql security definer set search_path = '' as $$
declare v_cotacao uuid; v_negociacao uuid; v_primeiro boolean;
begin
  select c.id, c.negociacao_id into v_cotacao, v_negociacao from public.cotacoes c where c.token = p_token and c.status = 'ok';
  if v_cotacao is null then return; end if;
  select primeiro_acesso_em is null into v_primeiro from public.proposta_situacao where cotacao_id = v_cotacao for update;
  update public.proposta_situacao set primeiro_acesso_em = coalesce(primeiro_acesso_em, now()),
    ultimo_acesso_em = now(), acessos = acessos + 1 where cotacao_id = v_cotacao;
  if v_primeiro then
    insert into public.negociacao_historico (negociacao_id, evento) values (v_negociacao, 'aberta');
  end if;
end $$;

grant execute on function dados_do_motor, marcar_proposta_enviada to authenticated, service_role;
grant execute on function ver_proposta, registrar_acesso to anon, authenticated, service_role;

-- Gravações de mais de uma tabela, inteiras ou nada. Rodam com a permissão de quem chama.
create function salvar_regional(p_id text, p_nome text, p_ufs text[]) returns void
language plpgsql security invoker set search_path = '' as $$
begin
  insert into public.regionais (id, nome) values (p_id, p_nome) on conflict (id) do update set nome = excluded.nome;
  delete from public.regional_ufs where regional_id = p_id and uf <> all (p_ufs);
  insert into public.regional_ufs (uf, regional_id) select u, p_id from unnest(p_ufs) u
    on conflict (uf) do update set regional_id = excluded.regional_id;
end $$;

create function salvar_base(p_id text, p_nome text, p_publico text, p_regionais text[]) returns void
language plpgsql security invoker set search_path = '' as $$
begin
  insert into public.bases (id, nome, publico) values (p_id, p_nome, p_publico)
    on conflict (id) do update set nome = excluded.nome, publico = excluded.publico;
  delete from public.base_regionais where base_id = p_id;
  insert into public.base_regionais (base_id, regional_id) select p_id, r from unnest(p_regionais) r;
end $$;

create function salvar_composicao(p_plano text, p_regional text, p_atende boolean, p_servicos jsonb, p_adicionais jsonb) returns void
language plpgsql security invoker set search_path = '' as $$
begin
  delete from public.plano_regionais where plano_id = p_plano and regional_id = p_regional;
  if not p_atende then return; end if;
  insert into public.plano_regionais (plano_id, regional_id) values (p_plano, p_regional);
  insert into public.plano_servicos (plano_id, regional_id, servico_id, detalhe, ordem)
    select p_plano, p_regional, i.v ->> 'id', nullif(trim(i.v ->> 'detalhe'), ''), i.n
    from jsonb_array_elements(p_servicos) with ordinality i(v, n);
  insert into public.plano_adicionais (plano_id, regional_id, adicional_id, preco_centavos, ordem)
    select p_plano, p_regional, i.v ->> 'id', (i.v ->> 'preco_centavos')::bigint, i.n
    from jsonb_array_elements(p_adicionais) with ordinality i(v, n);
end $$;

create function salvar_faixas(p_tabela text, p_categoria text, p_faixas jsonb) returns void
language plpgsql security invoker set search_path = '' as $$
declare f jsonb; v_id bigint;
begin
  delete from public.faixas where tabela_id = p_tabela and categoria_id = p_categoria;
  for f in select * from jsonb_array_elements(p_faixas) loop
    insert into public.faixas (tabela_id, categoria_id, fipe_de_centavos, fipe_ate_centavos, adesao_centavos,
        participacao_centavos, participacao_bps, cobra_rastreador)
      values (p_tabela, p_categoria, (f ->> 'fipe_de_centavos')::bigint, (f ->> 'fipe_ate_centavos')::bigint,
        (f ->> 'adesao_centavos')::bigint, (f ->> 'participacao_centavos')::bigint, (f ->> 'participacao_bps')::int,
        coalesce((f ->> 'cobra_rastreador')::boolean, false))
      returning id into v_id;
    insert into public.faixa_mensalidades (faixa_id, plano_id, mensalidade_centavos)
      select v_id, m.key, m.value::bigint from jsonb_each_text(f -> 'mensalidades') m where m.value is not null;
  end loop;
end $$;

-- Reajuste não mexe na tabela em uso: copia, muda a data e edita a cópia.
create function duplicar_tabela(p_origem text, p_id text, p_nome text, p_vigente_de date) returns void
language plpgsql security invoker set search_path = '' as $$
declare f public.faixas; v_id bigint;
begin
  insert into public.tabelas (id, nome, regional_id, vigente_de, adesao_padrao_centavos, lista_id)
    select p_id, p_nome, regional_id, p_vigente_de, adesao_padrao_centavos, lista_id from public.tabelas where id = p_origem;
  if not found then raise exception 'Tabela não encontrada.' using errcode = 'P0001'; end if;
  for f in select * from public.faixas where tabela_id = p_origem order by id loop
    insert into public.faixas (tabela_id, categoria_id, fipe_de_centavos, fipe_ate_centavos, adesao_centavos,
        participacao_centavos, participacao_bps, cobra_rastreador)
      values (p_id, f.categoria_id, f.fipe_de_centavos, f.fipe_ate_centavos, f.adesao_centavos,
        f.participacao_centavos, f.participacao_bps, f.cobra_rastreador) returning id into v_id;
    insert into public.faixa_mensalidades (faixa_id, plano_id, mensalidade_centavos)
      select v_id, plano_id, mensalidade_centavos from public.faixa_mensalidades where faixa_id = f.id;
  end loop;
end $$;

grant execute on function salvar_regional, salvar_base, salvar_composicao, salvar_faixas, duplicar_tabela
  to authenticated, service_role;
