-- Jeux de société : messagerie entre amis (verrouillée au départ) et boîte à idées
-- Ajoute des tables « jeux_… » et ne touche à aucune table des autres applis. Peut être rejoué sans risque.

-- ===== Interrupteurs =====
-- Ouvrir la messagerie :  update public.jeux_options set actif = true where cle = 'messagerie';
create table if not exists public.jeux_options (cle text primary key, actif boolean not null default false);
insert into public.jeux_options (cle, actif) values ('messagerie', false) on conflict (cle) do nothing;
alter table public.jeux_options enable row level security;
drop policy if exists "lire les options" on public.jeux_options;
create policy "lire les options" on public.jeux_options for select to anon, authenticated using (true);
revoke all on public.jeux_options from anon, authenticated;
grant select on public.jeux_options to anon, authenticated;

-- ===== À qui appartient un code ami =====
-- Le premier compte qui enregistre un code le garde : personne ne peut se faire passer pour un ami en recopiant son code
create table if not exists public.jeux_codes (
  fc text primary key check (fc ~ '^[A-Z0-9]{10}$'),
  uid uuid not null references auth.users (id) on delete cascade
);
create index if not exists jeux_codes_uid on public.jeux_codes (uid);
alter table public.jeux_codes enable row level security;
revoke all on public.jeux_codes from anon, authenticated;

create or replace function public.jeux_code_note() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if (new.data ->> 'fc') ~ '^[A-Z0-9]{10}$'
     and (select count(*) from public.jeux_codes c where c.uid = new.id) < 5 then
    insert into public.jeux_codes (fc, uid) values (new.data ->> 'fc', new.id) on conflict (fc) do nothing;
  end if;
  return null;
end $$;
revoke all on function public.jeux_code_note() from public, anon, authenticated;
drop trigger if exists jeux_code_note on public.jeux_profils;
create trigger jeux_code_note after insert or update on public.jeux_profils
  for each row execute function public.jeux_code_note();
insert into public.jeux_codes (fc, uid)
  select p.data ->> 'fc', p.id from public.jeux_profils p join auth.users u on u.id = p.id
  where (p.data ->> 'fc') ~ '^[A-Z0-9]{10}$' order by u.created_at
  on conflict (fc) do nothing;

-- ===== Conversations =====
create table if not exists public.jeux_conversations (
  id uuid primary key default gen_random_uuid(),
  nom text check (char_length(nom) between 1 and 40),       -- vide pour une conversation à deux
  duo text unique,                                          -- les deux comptes, pour n'avoir qu'une conversation à deux
  cree timestamptz not null default now(),
  dernier timestamptz not null default now(),
  check ((nom is null) <> (duo is null))
);
create table if not exists public.jeux_membres (
  conv uuid not null references public.jeux_conversations (id) on delete cascade,
  uid uuid not null references auth.users (id) on delete cascade,
  lu bigint not null default 0,
  primary key (conv, uid)
);
create index if not exists jeux_membres_uid on public.jeux_membres (uid);
create table if not exists public.jeux_messages (
  id bigint generated always as identity primary key,
  conv uuid not null references public.jeux_conversations (id) on delete cascade,
  uid uuid not null references auth.users (id) on delete cascade,
  genre text not null default 'texte' check (genre in ('texte', 'info', 'efface')),
  texte text not null check (char_length(texte) <= 1000),
  cree timestamptz not null default now()
);
create index if not exists jeux_messages_conv on public.jeux_messages (conv, id desc);
create index if not exists jeux_messages_uid on public.jeux_messages (uid, cree desc);
-- Aucun accès direct : tout passe par les fonctions ci-dessous, qui vérifient qui demande quoi
alter table public.jeux_conversations enable row level security;
alter table public.jeux_membres enable row level security;
alter table public.jeux_messages enable row level security;
revoke all on public.jeux_conversations, public.jeux_membres, public.jeux_messages from anon, authenticated;

-- Une conversation que tout le monde a quittée disparaît
create or replace function public.jeux_conv_vide() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  delete from public.jeux_conversations c where c.id = old.conv
    and not exists (select 1 from public.jeux_membres m where m.conv = old.conv);
  return null;
end $$;
revoke all on function public.jeux_conv_vide() from public, anon, authenticated;
drop trigger if exists jeux_conv_vide on public.jeux_membres;
create trigger jeux_conv_vide after delete on public.jeux_membres
  for each row execute function public.jeux_conv_vide();

-- ===== Outils internes (non appelables depuis le jeu) =====
create or replace function public.jeux_moi() returns uuid
language plpgsql stable security definer set search_path = '' as $$
declare moi uuid := auth.uid();
begin
  if moi is null then raise exception 'connexion'; end if;
  if not exists (select 1 from public.jeux_options where cle = 'messagerie' and actif) then raise exception 'verrouille'; end if;
  return moi;
end $$;
-- a et b se sont-ils ajoutés l'un l'autre ?
create or replace function public.jeux_amis(a uuid, b uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select a <> b
    and exists (select 1 from public.jeux_profils p, jsonb_array_elements(case jsonb_typeof(p.data -> 'fr') when 'array' then p.data -> 'fr' else '[]' end) f
                join public.jeux_codes c on c.fc = f ->> 'fc' where p.id = a and c.uid = b)
    and exists (select 1 from public.jeux_profils p, jsonb_array_elements(case jsonb_typeof(p.data -> 'fr') when 'array' then p.data -> 'fr' else '[]' end) f
                join public.jeux_codes c on c.fc = f ->> 'fc' where p.id = b and c.uid = a);
$$;
create or replace function public.jeux_nom(u uuid) returns text
language sql stable security definer set search_path = '' as $$
  select coalesce(nullif(left(regexp_replace((select p.data ->> 'name' from public.jeux_profils p where p.id = u), '[<>&"]', '', 'g'), 14), ''), 'Joueur');
$$;
create or replace function public.jeux_membres_de(c uuid, moi uuid) returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('uid', m.uid, 'nom', public.jeux_nom(m.uid), 'moi', m.uid = moi,
    'look', case when (p.data ->> 'look') ~ '^\d{1,9}$' then (p.data ->> 'look')::int else 0 end) order by m.uid = moi desc, m.uid), '[]')
  from public.jeux_membres m left join public.jeux_profils p on p.id = m.uid where m.conv = c;
$$;
revoke all on function public.jeux_moi(), public.jeux_amis(uuid, uuid), public.jeux_nom(uuid), public.jeux_membres_de(uuid, uuid) from public, anon, authenticated;

-- ===== Ce que le jeu peut appeler =====
-- Mes amis joignables : ils ont un compte et m'ont aussi dans leur liste
create or replace function public.jeux_msg_contacts() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare moi uuid := public.jeux_moi();
begin
  return coalesce((select jsonb_agg(jsonb_build_object('fc', c.fc, 'uid', c.uid))
    from public.jeux_profils p, jsonb_array_elements(case jsonb_typeof(p.data -> 'fr') when 'array' then p.data -> 'fr' else '[]' end) f
    join public.jeux_codes c on c.fc = f ->> 'fc' where p.id = moi and public.jeux_amis(moi, c.uid)), '[]');
end $$;

-- Mes conversations, la plus récente d'abord
create or replace function public.jeux_msg_liste() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare moi uuid := public.jeux_moi();
begin
  return coalesce((select jsonb_agg(x.j order by x.dernier desc) from (
    select c.dernier, jsonb_build_object('id', c.id, 'nom', c.nom, 'dernier', c.dernier, 'membres', public.jeux_membres_de(c.id, moi),
      'non_lus', (select count(*) from public.jeux_messages g where g.conv = c.id and g.id > m.lu and g.uid <> moi and g.genre = 'texte'),
      'apercu', (select jsonb_build_object('genre', g.genre, 'texte', left(g.texte, 80), 'uid', g.uid, 'cree', g.cree)
                 from public.jeux_messages g where g.conv = c.id order by g.id desc limit 1)) as j
    from public.jeux_membres m join public.jeux_conversations c on c.id = m.conv where m.uid = moi
    order by c.dernier desc limit 60) x), '[]');
end $$;

-- Ouvre la conversation avec un ami, ou crée un groupe quand un nom est donné
create or replace function public.jeux_msg_ouvrir(codes text[], titre text default null) returns uuid
language plpgsql security definer set search_path = '' as $$
declare moi uuid := public.jeux_moi(); eux uuid[]; c uuid; d text; t text := nullif(btrim(regexp_replace(coalesce(titre, ''), '\s+', ' ', 'g')), '');
begin
  select array_agg(distinct k.uid) into eux from public.jeux_codes k where k.fc = any (codes) and k.uid <> moi;
  if eux is null or cardinality(eux) <> cardinality(array(select distinct unnest(codes))) then raise exception 'pas_de_compte'; end if;
  if exists (select 1 from unnest(eux) u where not public.jeux_amis(moi, u)) then raise exception 'pas_ami'; end if;
  if t is null then
    if cardinality(eux) <> 1 then raise exception 'nom'; end if;
    d := least(moi, eux[1])::text || ':' || greatest(moi, eux[1])::text;
    insert into public.jeux_conversations (duo) values (d) on conflict (duo) do nothing;
    select id into c from public.jeux_conversations where duo = d;
    insert into public.jeux_membres (conv, uid) values (c, moi), (c, eux[1]) on conflict do nothing;
    return c;
  end if;
  if cardinality(eux) > 19 then raise exception 'trop'; end if;
  if (select count(*) from public.jeux_membres where uid = moi) >= 60 then raise exception 'trop_de_groupes'; end if;
  insert into public.jeux_conversations (nom) values (left(t, 40)) returning id into c;
  insert into public.jeux_membres (conv, uid) select c, u from unnest(eux || moi) u;
  insert into public.jeux_messages (conv, uid, genre, texte) values (c, moi, 'info', 'a créé le groupe');
  return c;
end $$;

-- Les messages : les 40 derniers, les plus anciens (avant) ou seulement les nouveaux (apres). Ouvrir vaut lecture.
create or replace function public.jeux_msg_fil(c uuid, avant bigint default null, apres bigint default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare moi uuid := public.jeux_moi(); r jsonb;
begin
  if not exists (select 1 from public.jeux_membres where conv = c and uid = moi) then raise exception 'pas_membre'; end if;
  select coalesce(jsonb_agg(jsonb_build_object('id', x.id, 'uid', x.uid, 'genre', x.genre, 'texte', x.texte, 'cree', x.cree) order by x.id), '[]') into r
  from (select * from public.jeux_messages g where g.conv = c and (avant is null or g.id < avant) and (apres is null or g.id > apres) order by g.id desc limit 40) x;
  if avant is null then
    update public.jeux_membres m set lu = greatest(m.lu, coalesce((select max(id) from public.jeux_messages where conv = c), 0)) where m.conv = c and m.uid = moi;
  end if;
  return jsonb_build_object('messages', r, 'nom', (select nom from public.jeux_conversations where id = c), 'membres', public.jeux_membres_de(c, moi),
    'effaces', (select coalesce(jsonb_agg(e.id), '[]') from (select id from public.jeux_messages where conv = c and genre = 'efface' order by id desc limit 50) e));
end $$;

create or replace function public.jeux_msg_envoyer(c uuid, t text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare moi uuid := public.jeux_moi(); autre uuid; m public.jeux_messages; x text := btrim(coalesce(t, ''), E' \n\r\t');
begin
  if not exists (select 1 from public.jeux_membres where conv = c and uid = moi) then raise exception 'pas_membre'; end if;
  if x = '' or char_length(x) > 1000 then raise exception 'longueur'; end if;
  -- à deux : si l'un a retiré l'autre de ses amis, plus aucun message ne passe
  if exists (select 1 from public.jeux_conversations where id = c and duo is not null) then
    select uid into autre from public.jeux_membres where conv = c and uid <> moi;
    if autre is null or not public.jeux_amis(moi, autre) then raise exception 'plus_ami'; end if;
  end if;
  if (select count(*) from public.jeux_messages where uid = moi and cree > now() - interval '1 minute') >= 20
     or (select count(*) from public.jeux_messages where uid = moi and cree > now() - interval '1 day') >= 1000 then raise exception 'trop_vite'; end if;
  insert into public.jeux_messages (conv, uid, texte) values (c, moi, x) returning * into m;
  update public.jeux_conversations set dernier = m.cree where id = c;
  update public.jeux_membres set lu = greatest(lu, m.id) where conv = c and uid = moi;
  return jsonb_build_object('id', m.id, 'uid', m.uid, 'genre', m.genre, 'texte', m.texte, 'cree', m.cree);
end $$;

create or replace function public.jeux_msg_effacer(m bigint) returns void
language plpgsql security definer set search_path = '' as $$
declare moi uuid := public.jeux_moi();
begin
  update public.jeux_messages set genre = 'efface', texte = '' where id = m and uid = moi and genre = 'texte';
end $$;

-- Vie d'un groupe : ajouter un de ses amis, renommer, quitter
create or replace function public.jeux_msg_groupe(c uuid, quoi text, valeur text default null) returns void
language plpgsql security definer set search_path = '' as $$
declare moi uuid := public.jeux_moi(); u uuid; t text;
begin
  if not exists (select 1 from public.jeux_membres m join public.jeux_conversations k on k.id = m.conv where m.conv = c and m.uid = moi and k.nom is not null) then raise exception 'pas_membre'; end if;
  if quoi = 'ajouter' then
    select uid into u from public.jeux_codes where fc = valeur;
    if u is null then raise exception 'pas_de_compte'; end if;
    if not public.jeux_amis(moi, u) then raise exception 'pas_ami'; end if;
    if (select count(*) from public.jeux_membres where conv = c) >= 20 then raise exception 'trop'; end if;
    insert into public.jeux_membres (conv, uid, lu) values (c, u, coalesce((select max(id) from public.jeux_messages where conv = c), 0)) on conflict do nothing;
    if found then insert into public.jeux_messages (conv, uid, genre, texte) values (c, moi, 'info', 'a ajouté ' || public.jeux_nom(u)); end if;
  elsif quoi = 'renommer' then
    t := nullif(btrim(regexp_replace(coalesce(valeur, ''), '\s+', ' ', 'g')), '');
    if t is null then raise exception 'nom'; end if;
    update public.jeux_conversations set nom = left(t, 40) where id = c;
    insert into public.jeux_messages (conv, uid, genre, texte) values (c, moi, 'info', 'a renommé le groupe');
  elsif quoi = 'quitter' then
    insert into public.jeux_messages (conv, uid, genre, texte) values (c, moi, 'info', 'a quitté le groupe');
    delete from public.jeux_membres where conv = c and uid = moi;
  else raise exception 'action'; end if;
end $$;

revoke all on function public.jeux_msg_contacts(), public.jeux_msg_liste(), public.jeux_msg_ouvrir(text[], text), public.jeux_msg_fil(uuid, bigint, bigint),
  public.jeux_msg_envoyer(uuid, text), public.jeux_msg_effacer(bigint), public.jeux_msg_groupe(uuid, text, text) from public, anon;
grant execute on function public.jeux_msg_contacts(), public.jeux_msg_liste(), public.jeux_msg_ouvrir(text[], text), public.jeux_msg_fil(uuid, bigint, bigint),
  public.jeux_msg_envoyer(uuid, text), public.jeux_msg_effacer(bigint), public.jeux_msg_groupe(uuid, text, text) to authenticated;

-- ===== Boîte à idées =====
-- Remplie seulement par la fonction serveur « jeux-retour », qui prévient ensuite l'admin par e-mail
create table if not exists public.jeux_retours (
  id bigint generated always as identity primary key,
  cree timestamptz not null default now(),
  genre text not null check (genre in ('idee', 'probleme', 'avis', 'signalement')),
  texte text not null check (char_length(texte) between 3 and 2000),
  nom text check (char_length(nom) <= 40),
  contact text check (char_length(contact) <= 120),
  version text check (char_length(version) <= 20),
  appareil text check (char_length(appareil) <= 300),
  empreinte text,                                            -- limite les envois en rafale, ne permet pas de retrouver quelqu'un
  envoye boolean not null default false
);
create index if not exists jeux_retours_attente on public.jeux_retours (id) where not envoye;
alter table public.jeux_retours enable row level security;
revoke all on public.jeux_retours from anon, authenticated;
grant select, insert, update on public.jeux_retours to service_role;

-- ===== Suppression de compte : les tables « jeux_… » ne comptent pas comme une autre appli =====
create or replace function public.jeux_supprimer() returns void
language plpgsql security definer set search_path = '' as $$
declare moi uuid := (select auth.uid()); sert boolean := false; t record;
begin
  if moi is null then return; end if;
  delete from public.jeux_messages where uid = moi;
  delete from public.jeux_membres where uid = moi;
  delete from public.jeux_codes where uid = moi;
  delete from public.jeux_profils where id = moi;
  for t in
    select c.conrelid::regclass::text as rel, a.attname as col
    from pg_catalog.pg_constraint c
    join pg_catalog.pg_class k on k.oid = c.conrelid
    join pg_catalog.pg_attribute a on a.attrelid = c.conrelid and a.attnum = c.conkey[1]
    where c.contype = 'f' and c.confrelid = 'auth.users'::regclass
      and c.connamespace = 'public'::regnamespace and k.relname not like 'jeux\_%'
  loop
    execute format('select exists (select 1 from %s where %I = $1)', t.rel, t.col) into sert using moi;
    if sert then return; end if;
  end loop;
  delete from auth.users where id = moi;
end $$;
revoke all on function public.jeux_supprimer() from public, anon;
grant execute on function public.jeux_supprimer() to authenticated;

notify pgrst, 'reload schema';
