-- A cotação usa o preço que está em cada plano (R19). Mudar o preço no cadastro do adicional
-- acompanha os planos que cobravam o preço antigo e respeita os que foram combinados à parte.
create function salvar_adicional(p_id text, p_nome text, p_preco_centavos bigint, p_conflita_com text[]) returns int
language plpgsql security invoker set search_path = '' as $$
declare v_antigo bigint; v_planos int := 0;
begin
  select preco_centavos into v_antigo from public.adicionais where id = p_id for update;
  insert into public.adicionais (id, nome, preco_centavos, conflita_com) values (p_id, p_nome, p_preco_centavos, p_conflita_com)
    on conflict (id) do update set nome = excluded.nome, preco_centavos = excluded.preco_centavos, conflita_com = excluded.conflita_com;
  -- O conflito vale para os dois lados (R21): desmarcar aqui também tira a marca feita no outro.
  update public.adicionais set conflita_com = array_remove(conflita_com, p_id)
    where p_id = any (conflita_com) and id <> all (p_conflita_com);
  if v_antigo <> p_preco_centavos then
    update public.plano_adicionais set preco_centavos = p_preco_centavos where adicional_id = p_id and preco_centavos = v_antigo;
    get diagnostics v_planos = row_count;
  end if;
  return v_planos;
end $$;
revoke execute on function salvar_adicional from public, anon;
grant execute on function salvar_adicional to authenticated, service_role;
