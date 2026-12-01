-- Fase 7.1: a tabela das fichas, com RLS.
-- A ficha inteira mora em `sheet_data`. As colunas de resumo existem só para listar e buscar,
-- e o app as grava no mesmo UPDATE do `sheet_data`.

create table public.characters (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,

  -- resumo para o dashboard
  name text not null check (char_length(btrim(name)) > 0),
  level integer not null default 0 check (level >= 0),
  classes text not null default '',
  species text not null default '',

  sheet_data jsonb not null check (jsonb_typeof(sheet_data) = 'object'),
  schema_version integer not null check (schema_version >= 1),

  -- a gravação só vale se a revisão ainda for a que a aba conhece; o banco incrementa a cada UPDATE
  revision bigint not null default 1,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index characters_user_updated_idx on public.characters (user_id, updated_at desc);

-- Quem grava não escolhe a revisão, o dono nem as datas de criação e de atualização.
create function public.characters_touch() returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.id := old.id;
  new.user_id := old.user_id;
  new.created_at := old.created_at;
  new.revision := old.revision + 1;
  new.updated_at := now();
  return new;
end;
$$;

revoke all on function public.characters_touch() from public, anon, authenticated;

create trigger characters_touch
before update on public.characters
for each row execute function public.characters_touch();

-- RLS: só o dono vê e altera a própria ficha.
alter table public.characters enable row level security;

-- Sem acesso automático a tabelas novas (desligado na criação do projeto): a concessão é explícita e só para quem entrou.
revoke all on table public.characters from anon;
grant select, insert, update, delete on table public.characters to authenticated;

create policy characters_select_own on public.characters
  for select to authenticated
  using ((select auth.uid()) = user_id);

create policy characters_insert_own on public.characters
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy characters_update_own on public.characters
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy characters_delete_own on public.characters
  for delete to authenticated
  using ((select auth.uid()) = user_id);
