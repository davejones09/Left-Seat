-- Left Seat – Airlines-Verzeichnis, Allianzen (max. 6), Mitflug-Abkommen, Allianz-Pinnwand
-- Grundgedanke: Miteinander statt Konkurrenz. Keine Ranglisten.
-- Ein Verzeichnis-Eintrag gehört entweder einem Solo-Spieler (id 'u:<uid>') oder einer Multiplayer-Airline (id = Einladungscode).

create table public.directory (
  id text primary key check (id ~ '^(u:[0-9a-f-]{36}|[A-Z0-9]{6})$'),
  owner uuid not null default auth.uid() references auth.users on delete cascade,
  name text not null check (length(name) between 1 and 60),
  icao text not null default '' check (length(icao) <= 4),
  hub text not null default '' check (length(hub) <= 4),
  logo text check (logo is null or length(logo) <= 90000),
  vis text not null default 'public' check (vis in ('public','alliance','private')),
  anon boolean not null default false,
  show_live boolean not null default true,
  info jsonb not null default '{}'::jsonb,   -- Flotte, Strecken, Ruf, Gründung, Piloten, Wochenflüge
  net jsonb not null default '[]'::jsonb,    -- Ziele des Streckennetzes
  sched jsonb not null default '[]'::jsonb,  -- freigegebene Flüge der nächsten Tage (für Mitflug)
  live jsonb not null default '[]'::jsonb,   -- Flüge in der Luft
  updated_at timestamptz not null default now()
);
-- Galerie-Logos (L01…, A01…) gibt es nur einmal
create unique index directory_logo_once on public.directory (logo) where logo ~ '^L[0-9]{2}$';

create table public.alliances (
  id uuid primary key default gen_random_uuid(),
  name text not null unique check (length(name) between 2 and 40),
  code text not null unique check (code ~ '^[A-Z0-9]{2,4}$'),
  color text not null default '#2f7d5b' check (color ~ '^#[0-9a-fA-F]{6}$'),
  logo text check (logo is null or logo ~ '^A[0-9]{2}$'),
  chief text not null references public.directory on delete cascade,
  goal_week text,
  created_at timestamptz not null default now()
);
create unique index alliances_logo_once on public.alliances (logo) where logo is not null;

create table public.alliance_members (
  alliance uuid not null references public.alliances on delete cascade,
  member text not null references public.directory on delete cascade,
  status text not null check (status in ('invited','requested','member')),
  created_at timestamptz not null default now(),
  primary key (alliance, member)
);
-- jede Airline höchstens in einer Allianz
create unique index alliance_one_per_airline on public.alliance_members (member) where status = 'member';

create table public.agreements (
  id uuid primary key default gen_random_uuid(),
  a text not null references public.directory on delete cascade,
  b text not null references public.directory on delete cascade,
  status text not null default 'proposed' check (status in ('proposed','active','ended')),
  until bigint not null,
  created_at timestamptz not null default now(),
  check (a <> b)
);

create table public.alliance_posts (
  id bigserial primary key,
  alliance uuid not null references public.alliances on delete cascade,
  author text not null references public.directory on delete cascade,
  name text not null default '' check (length(name) <= 40),
  body text not null check (length(body) between 1 and 280),
  created_at timestamptz not null default now()
);

alter table public.directory enable row level security;
alter table public.alliances enable row level security;
alter table public.alliance_members enable row level security;
alter table public.agreements enable row level security;
alter table public.alliance_posts enable row level security;

-- ---------- Hilfsfunktionen ----------
-- Darf ich für diesen Verzeichnis-Eintrag sprechen? (Solo-Besitzer oder Mitglied der Multiplayer-Airline)
create or replace function public.dir_mine(p_id text)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.directory d where d.id = p_id and (d.owner = auth.uid() or public.is_member(d.id)))
    or p_id = 'u:' || auth.uid()::text
    or public.is_member(p_id);
$$;
-- Bin ich (mit irgendeiner meiner Airlines) Mitglied dieser Allianz?
create or replace function public.ally_mine(p_alliance uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.alliance_members m where m.alliance = p_alliance and m.status = 'member' and public.dir_mine(m.member));
$$;
-- Ist dieser Eintrag mit mir verbündet (gleiche Allianz)?
create or replace function public.ally_with(p_id text)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.alliance_members m1 join public.alliance_members m2 on m1.alliance = m2.alliance
    where m1.member = p_id and m1.status = 'member' and m2.status = 'member' and public.dir_mine(m2.member));
$$;
create or replace function public.chief_mine(p_alliance uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.alliances a where a.id = p_alliance and public.dir_mine(a.chief));
$$;
-- höchstens 6 Mitglieder
create or replace function public.alliance_max6()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.status = 'member' and (select count(*) from public.alliance_members where alliance = new.alliance and status = 'member' and member <> new.member) >= 6 then
    raise exception 'Allianz ist voll (max. 6 Airlines)';
  end if;
  return new;
end $$;
create trigger alliance_max6 before insert or update on public.alliance_members for each row execute function public.alliance_max6();
-- Gründer wird automatisch Mitglied
create or replace function public.alliance_add_chief()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.alliance_members (alliance, member, status) values (new.id, new.chief, 'member');
  return new;
end $$;
create trigger alliance_add_chief after insert on public.alliances for each row execute function public.alliance_add_chief();
create trigger touch before update on public.directory for each row execute function public.touch();

-- ---------- Policies ----------
create policy "Verzeichnis lesen" on public.directory for select to authenticated
  using (vis = 'public' or public.dir_mine(id) or (vis = 'alliance' and public.ally_with(id)));
create policy "eigenen Eintrag anlegen" on public.directory for insert to authenticated
  with check (owner = (select auth.uid()) and public.dir_mine(id));
create policy "eigenen Eintrag ändern" on public.directory for update to authenticated
  using (public.dir_mine(id)) with check (public.dir_mine(id));
create policy "eigenen Eintrag löschen" on public.directory for delete to authenticated
  using (public.dir_mine(id));

create policy "Allianzen lesen" on public.alliances for select to authenticated using (true);
create policy "Allianz gründen" on public.alliances for insert to authenticated with check (public.dir_mine(chief));
create policy "Chef ändert" on public.alliances for update to authenticated using (public.dir_mine(chief)) with check (public.ally_mine(id));
create policy "Chef löst auf" on public.alliances for delete to authenticated using (public.dir_mine(chief));

create policy "Mitgliedschaften lesen" on public.alliance_members for select to authenticated using (true);
create policy "einladen oder anfragen" on public.alliance_members for insert to authenticated
  with check ((status = 'invited' and public.chief_mine(alliance)) or (status = 'requested' and public.dir_mine(member)));
create policy "annehmen" on public.alliance_members for update to authenticated
  using ((status = 'invited' and public.dir_mine(member)) or (status = 'requested' and public.chief_mine(alliance)))
  with check (status = 'member');
create policy "austreten oder entfernen" on public.alliance_members for delete to authenticated
  using (public.dir_mine(member) or public.chief_mine(alliance));

create policy "Abkommen der Beteiligten" on public.agreements for select to authenticated
  using (public.dir_mine(a) or public.dir_mine(b));
create policy "Abkommen vorschlagen" on public.agreements for insert to authenticated
  with check (status = 'proposed' and public.dir_mine(a));
create policy "Abkommen annehmen oder beenden" on public.agreements for update to authenticated
  using (public.dir_mine(a) or public.dir_mine(b))
  with check ((status = 'active' and public.dir_mine(b)) or status = 'ended');

create policy "Pinnwand lesen" on public.alliance_posts for select to authenticated using (public.ally_mine(alliance));
create policy "Pinnwand schreiben" on public.alliance_posts for insert to authenticated
  with check (public.ally_mine(alliance) and public.dir_mine(author));
create policy "eigenen Beitrag löschen" on public.alliance_posts for delete to authenticated using (public.dir_mine(author));

-- ---------- Rechte ----------
grant select, insert, update, delete on public.directory to authenticated;
grant select, insert, update, delete on public.alliances to authenticated;
grant select, insert, update, delete on public.alliance_members to authenticated;
grant select, insert, update on public.agreements to authenticated;
grant select, insert, delete on public.alliance_posts to authenticated;
grant usage, select on sequence public.alliance_posts_id_seq to authenticated;
revoke execute on function public.dir_mine(text), public.ally_mine(uuid), public.ally_with(text), public.chief_mine(uuid),
  public.alliance_max6(), public.alliance_add_chief() from public, anon;
grant execute on function public.dir_mine(text), public.ally_mine(uuid), public.ally_with(text), public.chief_mine(uuid) to authenticated;

alter publication supabase_realtime add table public.alliance_members, public.alliance_posts;
