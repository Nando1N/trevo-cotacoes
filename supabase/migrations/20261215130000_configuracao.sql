-- Configuração comercial: o que o administrador edita.
-- Os nomes seguem o dados.json, para a carga e as regras falarem a mesma língua.

create extension if not exists btree_gist with schema extensions;

create table regionais (
  id text primary key,
  nome text not null unique check (nome <> '')
);

-- O estado é a chave: ele não consegue pertencer a duas regionais (R1).
create table regional_ufs (
  uf text primary key check (uf ~ '^[A-Z]{2}$'),
  regional_id text not null references regionais on delete cascade
);

create table bases (
  id text primary key,
  nome text not null unique check (nome <> ''),
  publico text not null default 'interno' check (publico in ('interno', 'externo'))
);

create table base_regionais (
  base_id text references bases on delete cascade,
  regional_id text references regionais,
  primary key (base_id, regional_id)
);

create table categorias (
  id text primary key,
  nome text not null,
  tipo_veiculo text not null check (tipo_veiculo in ('carro', 'moto', 'caminhao')),
  desempate int not null
);

create table servicos (
  id text primary key,
  nome text not null check (nome <> ''),
  tipo text not null default 'beneficio' check (tipo in ('assistencia', 'beneficio')),
  descricao text
);

create table adicionais (
  id text primary key,
  nome text not null check (nome <> ''),
  preco_centavos bigint not null check (preco_centavos >= 0),
  conflita_com text[] not null default '{}'
);

create table planos (
  id text primary key,
  nome text not null unique check (nome <> ''),
  descricao text,
  tipo_veiculo text not null check (tipo_veiculo in ('carro', 'moto', 'caminhao')),
  ordem int not null default 0
);

create table plano_regionais (
  plano_id text references planos on delete cascade,
  regional_id text references regionais,
  primary key (plano_id, regional_id)
);

create table plano_servicos (
  plano_id text,
  regional_id text,
  servico_id text references servicos,
  detalhe text,
  ordem int not null,
  primary key (plano_id, regional_id, servico_id),
  foreign key (plano_id, regional_id) references plano_regionais on delete cascade
);

create table plano_adicionais (
  plano_id text,
  regional_id text,
  adicional_id text references adicionais,
  preco_centavos bigint not null check (preco_centavos >= 0),
  ordem int not null,
  primary key (plano_id, regional_id, adicional_id),
  foreign key (plano_id, regional_id) references plano_regionais on delete cascade
);

create table listas_de_veiculos (
  id text primary key
);

create table veiculo_marcas (
  lista_id text references listas_de_veiculos on delete cascade,
  categoria_id text references categorias,
  marca text not null,
  marca_normalizada text not null,
  ano_minimo int,
  familias text[] not null,
  versoes text[] not null,
  primary key (lista_id, categoria_id, marca_normalizada)
);
create index on veiculo_marcas (marca_normalizada);

create table tabelas (
  id text primary key,
  nome text not null check (nome <> ''),
  regional_id text not null references regionais,
  vigente_de date not null,
  vigente_ate date,
  adesao_padrao_centavos bigint not null check (adesao_padrao_centavos >= 0),
  lista_id text not null references listas_de_veiculos,
  check (vigente_ate is null or vigente_ate >= vigente_de),
  -- A R4 desempata pelo início mais recente. Dois inícios iguais não teriam vencedor.
  unique (regional_id, vigente_de)
);

create table faixas (
  id bigint generated always as identity primary key,
  tabela_id text not null references tabelas on delete cascade,
  categoria_id text not null references categorias,
  fipe_de_centavos bigint not null check (fipe_de_centavos >= 0),
  fipe_ate_centavos bigint not null,
  adesao_centavos bigint check (adesao_centavos >= 0),
  participacao_centavos bigint check (participacao_centavos >= 0),
  participacao_bps int check (participacao_bps between 0 and 10000),
  cobra_rastreador boolean not null default false,
  check (fipe_ate_centavos >= fipe_de_centavos),
  -- Participação é fixa ou percentual, nunca as duas (R15).
  check (num_nonnulls(participacao_centavos, participacao_bps) = 1),
  -- As duas pontas são da faixa (R10), então elas não podem se encostar.
  constraint faixas_nao_se_sobrepoem exclude using gist (
    tabela_id with =, categoria_id with =,
    int8range(fipe_de_centavos, fipe_ate_centavos, '[]') with &&
  )
);

create table faixa_mensalidades (
  faixa_id bigint references faixas on delete cascade,
  plano_id text references planos,
  mensalidade_centavos bigint not null check (mensalidade_centavos >= 0),
  primary key (faixa_id, plano_id)
);

-- Os casos oficiais, para a tela de Conferência rodar contra as tabelas que estão no banco.
create table casos_de_conferencia (
  id text primary key,
  titulo text not null,
  regras text[] not null,
  entrada jsonb not null,
  esperado jsonb not null
);
