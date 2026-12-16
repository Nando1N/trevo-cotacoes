-- Quem executa cada função, dito uma por uma.
--
-- O Postgres dá EXECUTE a PUBLIC em toda função nova, e o "alter default privileges ... in schema public"
-- não desfaz esse padrão, que é global. Por isso cada função fecha para todos e abre só para quem a usa.

revoke execute on all functions in schema public from public, anon, authenticated;

-- O que o vendedor e o administrador usam, com a permissão deles (RLS).
grant execute on function public.dados_do_motor(text) to authenticated;
grant execute on function public.marcar_proposta_enviada(uuid) to authenticated;
grant execute on function public.salvar_regional(text, text, text[]) to authenticated;
grant execute on function public.salvar_base(text, text, text, text[]) to authenticated;
grant execute on function public.salvar_composicao(text, text, boolean, jsonb, jsonb) to authenticated;
grant execute on function public.salvar_faixas(text, text, jsonb) to authenticated;
grant execute on function public.duplicar_tabela(text, text, text, date) to authenticated;
grant execute on function public.salvar_adicional(text, text, bigint, text[]) to authenticated;

-- A proposta pública: quem tem o link.
grant execute on function public.ver_proposta(text) to anon, authenticated;
grant execute on function public.registrar_acesso(text) to anon, authenticated;

-- gravar_cotacao fica só com service_role, que o servidor usa depois de calcular e conferir quem pede.
grant execute on all functions in schema public to service_role;

-- Daqui para a frente, função nova nasce fechada e cada uma abre só o que precisa.
alter default privileges revoke execute on functions from public;
