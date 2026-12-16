-- O mesmo "Gerar cotação" chegando duas vezes (clique duplo, nova tentativa depois de a rede cair)
-- não pode virar duas cotações: a gravada não se apaga. Se o mesmo retrato da mesma negociação
-- chegar de novo em até 30 segundos, devolve a que acabou de ser gravada.
-- A trava por negociação faz o segundo pedido esperar o primeiro, mesmo quando chegam juntos.

create or replace function gravar_cotacao(p_negociacao uuid, p_autor uuid, p_status text, p_data date, p_valida_ate date, p_retrato jsonb)
returns table (id uuid, numero bigint, token text)
language plpgsql security definer set search_path = '' as $$
declare c public.cotacoes;
begin
  perform pg_advisory_xact_lock(hashtextextended('gravar_cotacao:' || p_negociacao::text, 0));
  select * into c from public.cotacoes x
    where x.negociacao_id = p_negociacao and x.criada_por = p_autor and x.data_da_cotacao = p_data
      and x.retrato = p_retrato and x.criada_em > now() - interval '30 seconds'
    order by x.numero desc limit 1;
  if found then
    return query select c.id, c.numero, c.token;
    return;
  end if;
  insert into public.cotacoes (negociacao_id, criada_por, status, data_da_cotacao, valida_ate, retrato)
    values (p_negociacao, p_autor, p_status, p_data, p_valida_ate, p_retrato) returning * into c;
  insert into public.proposta_situacao (cotacao_id) values (c.id);
  insert into public.negociacao_historico (negociacao_id, autor_id, evento, detalhe)
    values (p_negociacao, p_autor, 'cotacao', lpad(c.numero::text, 6, '0'));
  update public.negociacoes n set etapa = case when n.etapa = 'novo_lead' then 'cotacao' else n.etapa end
    where n.id = p_negociacao;
  return query select c.id, c.numero, c.token;
end $$;

-- "create or replace" mantém as permissões, mas a regra fica escrita aqui também.
revoke execute on function gravar_cotacao(uuid, uuid, text, date, date, jsonb) from public, anon, authenticated;
grant execute on function gravar_cotacao(uuid, uuid, text, date, date, jsonb) to service_role;
