-- Jeux de société : écrire à un ami qui n'a pas encore de compte
-- Le message attend sur le serveur. Quand l'ami crée son compte avec son code ami, il rejoint la conversation et le lit.
-- À passer après 2-messagerie-et-retours.sql. Peut être rejoué sans risque.
create table if not exists public.jeux_attente (
  conv uuid not null references public.jeux_conversations (id) on delete cascade,
  fc text not null check (fc ~ '^[A-Z0-9]{10}$'),
  par uuid not null references auth.users (id) on delete cascade,   -- celui qui l'a invité
  nom text not null,
  look int not null default 0,
  primary key (conv, fc)
);
create index if not exists jeux_attente_fc on public.jeux_attente (fc);
alter table public.jeux_attente enable row level security;
revoke all on public.jeux_attente from anon, authenticated;

-- La fiche d'un ami dans ma liste (vide s'il n'y est pas)
create or replace function public.jeux_fiche(u uuid, code text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('nom', coalesce(nullif(left(regexp_replace(coalesce(f ->> 'n', ''), '[<>&"]', '', 'g'), 14), ''), 'Ami'),
    'look', case when (f ->> 'l') ~ '^\d{1,9}$' then (f ->> 'l')::int else 0 end)
  from public.jeux_profils p, jsonb_array_elements(case jsonb_typeof(p.data -> 'fr') when 'array' then p.data -> 'fr' else '[]' end) f
  where p.id = u and f ->> 'fc' = code limit 1;
$$;

-- À chaque sauvegarde d'un profil : le code ami est noté, puis les messages en attente sont remis
create or replace function public.jeux_code_note() returns trigger
language plpgsql security definer set search_path = '' as $$
declare a record; d text; n text; k uuid;
begin
  if (new.data ->> 'fc') ~ '^[A-Z0-9]{10}$'
     and (select count(*) from public.jeux_codes c where c.uid = new.id) < 5 then
    insert into public.jeux_codes (fc, uid) values (new.data ->> 'fc', new.id) on conflict (fc) do nothing;
  end if;
  begin
    for a in select x.conv, x.fc, x.par from public.jeux_attente x join public.jeux_codes c on c.fc = x.fc where c.uid = new.id loop
      if public.jeux_amis(new.id, a.par) then
        select duo into d from public.jeux_conversations where id = a.conv;
        if d is not null then
          n := least(new.id, a.par)::text || ':' || greatest(new.id, a.par)::text;
          select id into k from public.jeux_conversations where duo = n and id <> a.conv;
          if k is not null then   -- une conversation existe déjà : les messages la rejoignent
            update public.jeux_messages set conv = k where conv = a.conv;
            delete from public.jeux_conversations where id = a.conv;
            continue;
          end if;
          update public.jeux_conversations set duo = n where id = a.conv;
        end if;
        insert into public.jeux_membres (conv, uid) values (a.conv, new.id) on conflict do nothing;
        delete from public.jeux_attente where conv = a.conv and fc = a.fc;
      end if;
    end loop;
  exception when others then raise warning 'jeux_attente : %', sqlerrm;   -- ne doit jamais empêcher un profil de se sauvegarder
  end;
  return null;
end $$;

create or replace function public.jeux_membres_de(c uuid, moi uuid) returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce((select jsonb_agg(jsonb_build_object('uid', m.uid, 'nom', public.jeux_nom(m.uid), 'moi', m.uid = moi,
    'look', case when (p.data ->> 'look') ~ '^\d{1,9}$' then (p.data ->> 'look')::int else 0 end) order by m.uid = moi desc, m.uid)
    from public.jeux_membres m left join public.jeux_profils p on p.id = m.uid where m.conv = c), '[]')
  || coalesce((select jsonb_agg(jsonb_build_object('uid', null, 'nom', a.nom, 'moi', false, 'look', a.look, 'attente', true,
    'fc', case when public.jeux_fiche(moi, a.fc) is not null then a.fc end) order by a.fc) from public.jeux_attente a where a.conv = c), '[]');
$$;
revoke all on function public.jeux_fiche(uuid, text), public.jeux_code_note(), public.jeux_membres_de(uuid, uuid) from public, anon, authenticated;

-- Tous mes amis, avec leur état : ok (joignable), attente (pas de compte), non (a un compte, mais je ne suis pas dans sa liste)
create or replace function public.jeux_msg_contacts() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare moi uuid := public.jeux_moi();
begin
  return coalesce((select jsonb_agg(jsonb_build_object('fc', x.fc, 'uid', case when x.ami then x.uid end,
      'etat', case when x.uid is null then 'attente' when x.ami then 'ok' else 'non' end))
    from (select f ->> 'fc' as fc, c.uid, public.jeux_amis(moi, c.uid) as ami
      from public.jeux_profils p, jsonb_array_elements(case jsonb_typeof(p.data -> 'fr') when 'array' then p.data -> 'fr' else '[]' end) f
      left join public.jeux_codes c on c.fc = f ->> 'fc'
      where p.id = moi and (f ->> 'fc') ~ '^[A-Z0-9]{10}$' and c.uid is distinct from moi) x), '[]');
end $$;

create or replace function public.jeux_msg_ouvrir(codes text[], titre text default null) returns uuid
language plpgsql security definer set search_path = '' as $$
declare moi uuid := public.jeux_moi(); eux uuid[] := '{}'; att text[] := '{}'; k text; u uuid; c uuid; d text; n int := 0;
  t text := nullif(btrim(regexp_replace(coalesce(titre, ''), '\s+', ' ', 'g')), '');
begin
  for k in select distinct x from unnest(codes) x loop
    n := n + 1;
    select uid into u from public.jeux_codes where fc = k;
    if u is not null then
      if not public.jeux_amis(moi, u) then raise exception 'pas_ami'; end if;
      if not u = any (eux) then eux := eux || u; end if;
    elsif k ~ '^[A-Z0-9]{10}$' and public.jeux_fiche(moi, k) is not null then att := att || k;
    else raise exception 'pas_ami'; end if;
  end loop;
  if n = 0 then raise exception 'pas_ami'; end if;
  if n > 19 then raise exception 'trop'; end if;
  if t is null then
    if n <> 1 then raise exception 'nom'; end if;
    d := case when cardinality(eux) = 1 then least(moi, eux[1])::text || ':' || greatest(moi, eux[1])::text else moi::text || ':' || att[1] end;
    insert into public.jeux_conversations (duo) values (d) on conflict (duo) do nothing;
    select id into c from public.jeux_conversations where duo = d;
  else
    if (select count(*) from public.jeux_membres where uid = moi) >= 60 then raise exception 'trop_de_groupes'; end if;
    insert into public.jeux_conversations (nom) values (left(t, 40)) returning id into c;
  end if;
  insert into public.jeux_membres (conv, uid) select c, m from unnest(eux || moi) m on conflict do nothing;
  insert into public.jeux_attente (conv, fc, par, nom, look)
    select c, x, moi, public.jeux_fiche(moi, x) ->> 'nom', (public.jeux_fiche(moi, x) ->> 'look')::int from unnest(att) x on conflict do nothing;
  if t is not null then insert into public.jeux_messages (conv, uid, genre, texte) values (c, moi, 'info', 'a créé le groupe'); end if;
  return c;
end $$;

create or replace function public.jeux_msg_envoyer(c uuid, t text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare moi uuid := public.jeux_moi(); autre uuid; m public.jeux_messages; x text := btrim(coalesce(t, ''), E' \n\r\t');
begin
  if not exists (select 1 from public.jeux_membres where conv = c and uid = moi) then raise exception 'pas_membre'; end if;
  if x = '' or char_length(x) > 1000 then raise exception 'longueur'; end if;
  -- à deux : il faut être encore amis, ou avoir encore dans sa liste l'ami dont on attend le compte
  if exists (select 1 from public.jeux_conversations where id = c and duo is not null) then
    select uid into autre from public.jeux_membres where conv = c and uid <> moi;
    if autre is not null then
      if not public.jeux_amis(moi, autre) then raise exception 'plus_ami'; end if;
    elsif not exists (select 1 from public.jeux_attente a where a.conv = c and public.jeux_fiche(moi, a.fc) is not null) then raise exception 'plus_ami'; end if;
  end if;
  if (select count(*) from public.jeux_messages where uid = moi and cree > now() - interval '1 minute') >= 20
     or (select count(*) from public.jeux_messages where uid = moi and cree > now() - interval '1 day') >= 1000 then raise exception 'trop_vite'; end if;
  insert into public.jeux_messages (conv, uid, texte) values (c, moi, x) returning * into m;
  update public.jeux_conversations set dernier = m.cree where id = c;
  update public.jeux_membres set lu = greatest(lu, m.id) where conv = c and uid = moi;
  return jsonb_build_object('id', m.id, 'uid', m.uid, 'genre', m.genre, 'texte', m.texte, 'cree', m.cree);
end $$;

create or replace function public.jeux_msg_groupe(c uuid, quoi text, valeur text default null) returns void
language plpgsql security definer set search_path = '' as $$
declare moi uuid := public.jeux_moi(); u uuid; t text; f jsonb;
begin
  if not exists (select 1 from public.jeux_membres m join public.jeux_conversations k on k.id = m.conv where m.conv = c and m.uid = moi and k.nom is not null) then raise exception 'pas_membre'; end if;
  if quoi = 'ajouter' then
    if (select count(*) from public.jeux_membres where conv = c) + (select count(*) from public.jeux_attente where conv = c) >= 20 then raise exception 'trop'; end if;
    select uid into u from public.jeux_codes where fc = valeur;
    if u is not null then
      if not public.jeux_amis(moi, u) then raise exception 'pas_ami'; end if;
      t := public.jeux_nom(u);
      insert into public.jeux_membres (conv, uid, lu) values (c, u, coalesce((select max(id) from public.jeux_messages where conv = c), 0)) on conflict do nothing;
    else
      f := public.jeux_fiche(moi, valeur);
      if f is null or valeur !~ '^[A-Z0-9]{10}$' then raise exception 'pas_ami'; end if;
      t := f ->> 'nom';
      insert into public.jeux_attente (conv, fc, par, nom, look) values (c, valeur, moi, t, (f ->> 'look')::int) on conflict do nothing;
    end if;
    if found then insert into public.jeux_messages (conv, uid, genre, texte) values (c, moi, 'info', 'a ajouté ' || t); end if;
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

create or replace function public.jeux_supprimer() returns void
language plpgsql security definer set search_path = '' as $$
declare moi uuid := (select auth.uid()); sert boolean := false; t record;
begin
  if moi is null then return; end if;
  delete from public.jeux_attente where par = moi;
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

notify pgrst, 'reload schema';
