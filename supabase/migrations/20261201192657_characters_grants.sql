-- Endurece as permissões de public.characters.
-- A migration anterior só revogou `anon`; conferido no banco, `authenticated` ainda tinha tudo (os privilégios padrão do
-- schema public são concedidos mesmo com "Grant API access to new tables automatically" desligado), inclusive TRUNCATE,
-- que ignora a RLS. Para quem entrou, ficam só as quatro operações que as políticas cobrem.
-- Tabelas novas nascem com os mesmos privilégios padrão: cada migration que cria uma repete este revoke e este grant.

revoke all on table public.characters from anon, authenticated;
grant select, insert, update, delete on table public.characters to authenticated;
