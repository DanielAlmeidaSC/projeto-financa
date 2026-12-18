-- Opcional: a API já cria esta tabela sozinha no primeiro acesso.
create table if not exists estado (
  id            text primary key,
  dados         jsonb       not null,
  versao        integer     not null default 1,
  atualizado_em timestamptz not null default now()
);
