-- O que o vendedor movimenta: negociação muda o tempo todo, cotação nunca muda.

create table perfis (
  id uuid primary key references auth.users on delete restrict,
  nome text not null check (nome <> ''),
  email text not null,
  whatsapp text not null check (whatsapp ~ '^\d{10,11}$'),
  papel text not null check (papel in ('administrador', 'vendedor')),
  base_id text not null references bases,
  ativo boolean not null default true,
  criado_em timestamptz not null default now()
);

create table negociacoes (
  id uuid primary key default gen_random_uuid(),
  vendedor_id uuid not null references perfis,
  base_id text not null references bases,
  etapa text not null default 'novo_lead'
    check (etapa in ('novo_lead', 'cotacao', 'em_negociacao', 'venda', 'perdida')),
  motivo_perda text,
  cliente_nome text not null check (cliente_nome <> ''),
  cliente_celular text not null check (cliente_celular ~ '^\d{10,11}$'),
  cliente_email text,
  placa text check (placa ~ '^[A-Z]{3}\d[A-Z0-9]\d{2}$'),
  tipo text not null check (tipo in ('carro', 'moto', 'caminhao')),
  marca text not null check (marca <> ''),
  modelo text not null check (modelo <> ''),
  ano_modelo int check (ano_modelo between 1900 and 2100),
  valor_fipe_centavos bigint not null check (valor_fipe_centavos > 0),
  uf text check (uf ~ '^[A-Z]{2}$'),
  criada_em timestamptz not null default now(),
  atualizada_em timestamptz not null default now(),
  check (etapa <> 'perdida' or motivo_perda is not null)
);
create index on negociacoes (vendedor_id, atualizada_em desc);

create table negociacao_historico (
  id bigint generated always as identity primary key,
  negociacao_id uuid not null references negociacoes on delete cascade,
  autor_id uuid references perfis,
  evento text not null,
  detalhe text,
  em timestamptz not null default now()
);
create index on negociacao_historico (negociacao_id, em desc);

create table cotacoes (
  id uuid primary key default gen_random_uuid(),
  numero bigint generated always as identity unique,
  negociacao_id uuid not null references negociacoes on delete restrict,
  -- 144 bits aleatórios: o número é sequencial, o link não pode ser adivinhado.
  token text not null unique default encode(extensions.gen_random_bytes(18), 'hex'),
  status text not null check (status in ('ok', 'fora_da_tabela')),
  criada_por uuid not null references perfis,
  criada_em timestamptz not null default now(),
  data_da_cotacao date not null,
  valida_ate date,
  retrato jsonb not null
);
create index on cotacoes (negociacao_id, criada_em desc);

-- O que acontece com a proposta depois de gravada mora fora do retrato.
create table proposta_situacao (
  cotacao_id uuid primary key references cotacoes,
  enviada_em timestamptz,
  primeiro_acesso_em timestamptz,
  ultimo_acesso_em timestamptz,
  acessos int not null default 0
);

-- R26, valendo também para a chave de serviço e para quem abrir o painel do banco.
create function recusar_mudanca_no_retrato() returns trigger language plpgsql set search_path = '' as $$
begin
  raise exception 'A cotação gravada não pode ser alterada nem apagada. Gere uma nova.' using errcode = 'P0001';
end $$;
create trigger cotacao_nao_muda before update or delete on cotacoes
  for each row execute function recusar_mudanca_no_retrato();
create trigger cotacao_nao_esvazia before truncate on cotacoes
  for each statement execute function recusar_mudanca_no_retrato();

create function anotar_negociacao() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'INSERT' then
    insert into public.negociacao_historico (negociacao_id, autor_id, evento)
      values (new.id, auth.uid(), 'criada');
  elsif new.etapa <> old.etapa then
    insert into public.negociacao_historico (negociacao_id, autor_id, evento, detalhe)
      values (new.id, auth.uid(), 'etapa:' || new.etapa, case when new.etapa = 'perdida' then new.motivo_perda end);
  end if;
  return null;
end $$;
create trigger historico_da_negociacao after insert or update on negociacoes
  for each row execute function anotar_negociacao();

create function carimbar_atualizacao() returns trigger language plpgsql set search_path = '' as $$
begin
  new.atualizada_em := now();
  if new.etapa <> 'perdida' then new.motivo_perda := null; end if;
  return new;
end $$;
create trigger negociacao_atualizada before update on negociacoes
  for each row execute function carimbar_atualizacao();
