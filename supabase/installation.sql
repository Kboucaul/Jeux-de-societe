-- Jeux de société : sauvegarde des profils en ligne
-- À coller une seule fois dans Supabase : SQL Editor > New query > Run.
-- Ce fichier ne contient aucun secret et ne touche pas aux tables existantes.

-- Une ligne par compte : prénom, Viking, amis et résultats
create table if not exists public.jeux_profils (
  id uuid primary key references auth.users (id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  maj timestamptz not null default now(),
  constraint jeux_profils_taille check (length(data::text) < 100000)
);

-- Chacun ne voit et ne modifie que sa propre ligne
alter table public.jeux_profils enable row level security;
drop policy if exists "lire son profil de jeu" on public.jeux_profils;
drop policy if exists "creer son profil de jeu" on public.jeux_profils;
drop policy if exists "modifier son profil de jeu" on public.jeux_profils;
create policy "lire son profil de jeu" on public.jeux_profils for select to authenticated using ((select auth.uid()) = id);
create policy "creer son profil de jeu" on public.jeux_profils for insert to authenticated with check ((select auth.uid()) = id);
create policy "modifier son profil de jeu" on public.jeux_profils for update to authenticated
  using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

revoke all on public.jeux_profils from anon, authenticated;
grant select on public.jeux_profils to authenticated;
grant insert (id, data) on public.jeux_profils to authenticated;
grant update (id, data) on public.jeux_profils to authenticated;

-- Date posée par le serveur : sert à repérer un changement fait sur un autre appareil
create or replace function public.jeux_profils_maj() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.maj := clock_timestamp();
  return new;
end $$;
drop trigger if exists jeux_profils_maj on public.jeux_profils;
create trigger jeux_profils_maj before insert or update on public.jeux_profils
  for each row execute function public.jeux_profils_maj();

-- Suppression demandée depuis le jeu : efface le profil de jeu, puis le compte lui-même,
-- sauf s'il sert aussi à une autre appli du projet (une ligne dans une autre table reliée aux comptes)
create or replace function public.jeux_supprimer() returns void
language plpgsql security definer set search_path = '' as $$
declare moi uuid := (select auth.uid()); sert boolean := false; t record;
begin
  if moi is null then return; end if;
  delete from public.jeux_profils where id = moi;
  for t in
    select c.conrelid::regclass::text as rel, a.attname as col
    from pg_catalog.pg_constraint c
    join pg_catalog.pg_attribute a on a.attrelid = c.conrelid and a.attnum = c.conkey[1]
    where c.contype = 'f' and c.confrelid = 'auth.users'::regclass
      and c.connamespace = 'public'::regnamespace and c.conrelid <> 'public.jeux_profils'::regclass
  loop
    execute format('select exists (select 1 from %s where %I = $1)', t.rel, t.col) into sert using moi;
    if sert then return; end if;
  end loop;
  delete from auth.users where id = moi;
end $$;
revoke all on function public.jeux_supprimer() from public, anon;
grant execute on function public.jeux_supprimer() to authenticated;

-- L'interface voit la nouvelle table tout de suite
notify pgrst, 'reload schema';
