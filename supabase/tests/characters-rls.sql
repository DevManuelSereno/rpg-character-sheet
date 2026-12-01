-- Teste da RLS de `public.characters` (fase 7.1). Roda no projeto ligado e não deixa nada para trás:
--   pnpm supabase db query --remote -f supabase/tests/characters-rls.sql
-- Usa o primeiro usuário de auth.users como "dono" e um uuid inventado como "estranho".
-- Qualquer verificação que falhar aborta com "FALHA: ..."; tudo é desfeito no fim, passando ou não.

begin;

do $$
declare
  owner_id uuid;
  stranger uuid := gen_random_uuid();
  char_id uuid;
  n integer;
  rev bigint;
  kept uuid;
begin
  select id into owner_id from auth.users order by created_at limit 1;
  if owner_id is null then
    raise exception 'FALHA: não há usuário em auth.users; crie o usuário antes do teste';
  end if;

  -- 0. permissões da tabela: quem entrou tem só as quatro operações (TRUNCATE ignoraria a RLS) e anon não tem nenhuma
  if has_table_privilege('authenticated', 'public.characters', 'TRUNCATE')
    or has_table_privilege('authenticated', 'public.characters', 'REFERENCES')
    or has_table_privilege('authenticated', 'public.characters', 'TRIGGER') then
    raise exception 'FALHA: authenticated tem privilégio além de select, insert, update e delete';
  end if;
  if not (has_table_privilege('authenticated', 'public.characters', 'SELECT')
    and has_table_privilege('authenticated', 'public.characters', 'INSERT')
    and has_table_privilege('authenticated', 'public.characters', 'UPDATE')
    and has_table_privilege('authenticated', 'public.characters', 'DELETE')) then
    raise exception 'FALHA: authenticated perdeu uma das quatro operações';
  end if;
  if has_table_privilege('anon', 'public.characters', 'SELECT')
    or has_table_privilege('anon', 'public.characters', 'INSERT')
    or has_table_privilege('anon', 'public.characters', 'UPDATE')
    or has_table_privilege('anon', 'public.characters', 'DELETE') then
    raise exception 'FALHA: anon tem acesso à tabela';
  end if;

  -- 1. o dono cria, lê e altera a própria ficha
  perform set_config('request.jwt.claims', json_build_object('sub', owner_id, 'role', 'authenticated')::text, true);
  set local role authenticated;

  insert into public.characters (name, sheet_data, schema_version)
  values ('Teste de RLS', '{}'::jsonb, 1)
  returning id into char_id;

  select count(*) into n from public.characters where id = char_id;
  if n <> 1 then raise exception 'FALHA: o dono não leu a própria ficha'; end if;

  update public.characters set name = 'Teste de RLS 2', revision = 99 where id = char_id returning revision into rev;
  if rev <> 2 then raise exception 'FALHA: a revisão deveria ser 2 e é % (o banco é quem a incrementa)', rev; end if;

  update public.characters set user_id = stranger where id = char_id returning user_id into kept;
  if kept <> owner_id then raise exception 'FALHA: o dono conseguiu passar a ficha para outro usuário'; end if;

  -- 2. outro usuário autenticado não enxerga nem mexe na ficha do dono
  perform set_config('request.jwt.claims', json_build_object('sub', stranger, 'role', 'authenticated')::text, true);

  select count(*) into n from public.characters;
  if n <> 0 then raise exception 'FALHA: outro usuário leu % ficha(s)', n; end if;

  update public.characters set name = 'invadida' where id = char_id;
  get diagnostics n = row_count;
  if n <> 0 then raise exception 'FALHA: outro usuário alterou a ficha'; end if;

  delete from public.characters where id = char_id;
  get diagnostics n = row_count;
  if n <> 0 then raise exception 'FALHA: outro usuário apagou a ficha'; end if;

  begin
    insert into public.characters (user_id, name, sheet_data, schema_version)
    values (owner_id, 'em nome do dono', '{}'::jsonb, 1);
    raise exception 'FALHA: outro usuário criou uma ficha em nome do dono';
  exception when insufficient_privilege then
    null;
  end;

  -- 3. quem não entrou (anon) não tem nem acesso à tabela
  set local role anon;
  begin
    perform count(*) from public.characters;
    raise exception 'FALHA: anon conseguiu ler a tabela';
  exception when insufficient_privilege then
    null;
  end;
end;
$$;

reset role;

select 'RLS de characters: todas as verificações passaram' as resultado;

rollback;
