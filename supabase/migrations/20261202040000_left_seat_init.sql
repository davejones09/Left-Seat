-- Left Seat – Grundschema: Cloud-Spielstand, Profil, Multiplayer-Airlines
-- Alle Tabellen mit Row Level Security. Jeder sieht nur seinen eigenen Stand
-- und die Airlines, in denen er Mitglied ist.

-- ---------- Tabellen ----------
create table public.saves (
  uid uuid primary key default auth.uid() references auth.users on delete cascade,
  at bigint not null,
  body text not null,
  updated_at timestamptz not null default now()
);

create table public.profiles (
  uid uuid primary key default auth.uid() references auth.users on delete cascade,
  aid text,
  updated_at timestamptz not null default now()
);

create table public.airlines (
  aid text primary key check (aid ~ '^[A-Z0-9]{6}$'),
  owner uuid not null default auth.uid() references auth.users on delete cascade,
  state jsonb not null,
  rev integer not null default 1,
  by_uid uuid,
  at bigint,
  updated_at timestamptz not null default now()
);

create table public.airline_members (
  aid text not null references public.airlines on delete cascade,
  uid uuid not null default auth.uid() references auth.users on delete cascade,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  primary key (aid, uid)
);

create table public.airline_locks (
  aid text not null references public.airlines on delete cascade,
  name text not null,
  holder uuid not null,
  expires_at timestamptz not null,
  primary key (aid, name)
);

alter table public.saves enable row level security;
alter table public.profiles enable row level security;
alter table public.airlines enable row level security;
alter table public.airline_members enable row level security;
alter table public.airline_locks enable row level security;

-- ---------- Hilfsfunktion ----------
create or replace function public.is_member(p_aid text)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.airline_members m where m.aid = p_aid and m.uid = auth.uid());
$$;

-- Gründer wird automatisch Mitglied
create or replace function public.airline_add_owner()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.airline_members (aid, uid) values (new.aid, new.owner) on conflict do nothing;
  return new;
end $$;
create trigger airline_add_owner after insert on public.airlines
  for each row execute function public.airline_add_owner();

-- updated_at pflegen
create or replace function public.touch()
returns trigger language plpgsql set search_path = '' as $$
begin new.updated_at = now(); return new; end $$;
create trigger touch before update on public.saves for each row execute function public.touch();
create trigger touch before update on public.profiles for each row execute function public.touch();
create trigger touch before update on public.airlines for each row execute function public.touch();
create trigger touch before update on public.airline_members for each row execute function public.touch();

-- ---------- Policies ----------
create policy "eigener Spielstand" on public.saves for all to authenticated
  using (uid = (select auth.uid())) with check (uid = (select auth.uid()));

create policy "eigenes Profil" on public.profiles for all to authenticated
  using (uid = (select auth.uid())) with check (uid = (select auth.uid()));

create policy "Mitglieder lesen" on public.airlines for select to authenticated
  using (public.is_member(aid));
create policy "Gründen" on public.airlines for insert to authenticated
  with check (owner = (select auth.uid()));
create policy "Mitglieder schreiben" on public.airlines for update to authenticated
  using (public.is_member(aid)) with check (public.is_member(aid));

create policy "Mitglieder sehen Crew" on public.airline_members for select to authenticated
  using (public.is_member(aid));
create policy "eigener Eintrag anlegen" on public.airline_members for insert to authenticated
  with check (uid = (select auth.uid()) and public.is_member(aid));
create policy "eigener Eintrag ändern" on public.airline_members for update to authenticated
  using (uid = (select auth.uid())) with check (uid = (select auth.uid()));
create policy "austreten" on public.airline_members for delete to authenticated
  using (uid = (select auth.uid()));
-- airline_locks: kein direkter Zugriff, nur über acquire_lock()

-- ---------- Funktionen für die App ----------
-- Beitreten per Einladungscode: liefert die Airline und macht den Aufrufer zum Mitglied
create or replace function public.join_airline(p_aid text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare r public.airlines;
begin
  if auth.uid() is null then raise exception 'not authenticated'; end if;
  select * into r from public.airlines where aid = upper(p_aid);
  if not found then return null; end if;
  insert into public.airline_members (aid, uid) values (r.aid, auth.uid()) on conflict do nothing;
  return jsonb_build_object('state', r.state, 'rev', r.rev, 'by', r.by_uid, 'at', r.at);
end $$;

-- Simulations-Sperre: der Hintergrundbetrieb läuft immer nur bei einem Spieler
create or replace function public.acquire_lock(p_aid text, p_name text, p_ttl_ms integer)
returns boolean language plpgsql security definer set search_path = '' as $$
declare ok boolean;
begin
  if not public.is_member(p_aid) then return false; end if;
  insert into public.airline_locks as l (aid, name, holder, expires_at)
  values (p_aid, p_name, auth.uid(), now() + make_interval(secs => least(greatest(p_ttl_ms, 1000), 600000) / 1000.0))
  on conflict (aid, name) do update
    set holder = excluded.holder, expires_at = excluded.expires_at
    where l.holder = auth.uid() or l.expires_at < now()
  returning true into ok;
  return coalesce(ok, false);
end $$;

-- ---------- Rechte ----------
revoke all on public.saves, public.profiles, public.airlines, public.airline_members, public.airline_locks from anon, authenticated;
grant select, insert, update, delete on public.saves to authenticated;
grant select, insert, update, delete on public.profiles to authenticated;
grant select, insert, update on public.airlines to authenticated;
grant select, insert, update, delete on public.airline_members to authenticated;

revoke execute on function public.is_member(text), public.join_airline(text), public.acquire_lock(text, text, integer),
  public.airline_add_owner(), public.touch() from public, anon;
grant execute on function public.is_member(text), public.join_airline(text), public.acquire_lock(text, text, integer) to authenticated;

-- ---------- Live-Updates ----------
alter publication supabase_realtime add table public.airlines, public.airline_members;
