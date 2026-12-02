-- Left Seat – Spielermarkt: Spieler verkaufen oder verleasen sich gegenseitig Flugzeuge.
-- Lesen über RLS, alle Änderungen nur über Funktionen mit Prüfungen.
-- Allianz-Partner sehen neue Angebote 24 Stunden früher.

create table public.market_offers (
  id uuid primary key default gen_random_uuid(),
  seller text not null references public.directory on delete cascade,
  seller_name text not null default '',
  kind text not null check (kind in ('sale','lease')),
  ac jsonb not null,
  ask bigint not null check (ask > 0),
  term integer check (term is null or term between 1 and 60),
  status text not null default 'open' check (status in ('open','sold','withdrawn')),
  buyer text,
  price bigint,
  ally_until timestamptz not null default now() + interval '24 hours',
  created_at timestamptz not null default now()
);
create table public.market_bids (
  id uuid primary key default gen_random_uuid(),
  offer uuid not null references public.market_offers on delete cascade,
  bidder text not null references public.directory on delete cascade,
  bidder_name text not null default '',
  amount bigint not null check (amount > 0),
  status text not null default 'open' check (status in ('open','countered','accepted','declined','withdrawn')),
  counter bigint,
  picked boolean not null default false,
  paid boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.market_offers enable row level security;
alter table public.market_bids enable row level security;

create policy "Angebote sehen" on public.market_offers for select to authenticated
  using (public.dir_mine(seller) or (buyer is not null and public.dir_mine(buyer))
    or (status = 'open' and (ally_until < now() or public.ally_with(seller))));
create policy "Gebote sehen" on public.market_bids for select to authenticated
  using (public.dir_mine(bidder) or exists (select 1 from public.market_offers o where o.id = offer and public.dir_mine(o.seller)));

-- ---------- Funktionen ----------
create or replace function public.pm_list(p_seller text, p_name text, p_kind text, p_ac jsonb, p_ask bigint, p_term integer)
returns uuid language plpgsql security definer set search_path = '' as $$
declare v uuid;
begin
  if not public.dir_mine(p_seller) then raise exception 'not allowed'; end if;
  if length(p_ac::text) > 20000 then raise exception 'too large'; end if;
  insert into public.market_offers (seller, seller_name, kind, ac, ask, term)
  values (p_seller, left(coalesce(p_name,''),60), p_kind, p_ac, p_ask, case when p_kind = 'lease' then coalesce(p_term,12) else null end)
  returning id into v;
  return v;
end $$;

create or replace function public.pm_withdraw(p_offer uuid)
returns void language plpgsql security definer set search_path = '' as $$
begin
  update public.market_offers set status = 'withdrawn' where id = p_offer and status = 'open' and public.dir_mine(seller);
  update public.market_bids set status = 'declined' where offer = p_offer and status in ('open','countered');
end $$;

create or replace function public.pm_bid(p_offer uuid, p_bidder text, p_name text, p_amount bigint)
returns uuid language plpgsql security definer set search_path = '' as $$
declare o public.market_offers; v uuid;
begin
  if not public.dir_mine(p_bidder) then raise exception 'not allowed'; end if;
  select * into o from public.market_offers where id = p_offer;
  if not found or o.status <> 'open' then raise exception 'Angebot nicht mehr verfügbar'; end if;
  if o.seller = p_bidder then raise exception 'eigenes Angebot'; end if;
  if o.ally_until > now() and not public.ally_with(o.seller) then raise exception 'noch nur für Allianz-Partner'; end if;
  update public.market_bids set status = 'withdrawn' where offer = p_offer and bidder = p_bidder and status in ('open','countered');
  insert into public.market_bids (offer, bidder, bidder_name, amount) values (p_offer, p_bidder, left(coalesce(p_name,''),60), p_amount) returning id into v;
  return v;
end $$;

-- Verkäufer: annehmen, ablehnen oder Gegenangebot
create or replace function public.pm_answer(p_bid uuid, p_action text, p_counter bigint)
returns void language plpgsql security definer set search_path = '' as $$
declare b public.market_bids; o public.market_offers;
begin
  select * into b from public.market_bids where id = p_bid;
  select * into o from public.market_offers where id = b.offer;
  if not found or not public.dir_mine(o.seller) then raise exception 'not allowed'; end if;
  if o.status <> 'open' or b.status not in ('open','countered') then raise exception 'nicht mehr offen'; end if;
  if p_action = 'accept' then
    update public.market_bids set status = 'accepted' where id = p_bid;
    update public.market_bids set status = 'declined' where offer = o.id and id <> p_bid and status in ('open','countered');
    update public.market_offers set status = 'sold', buyer = b.bidder, price = b.amount where id = o.id;
  elsif p_action = 'decline' then
    update public.market_bids set status = 'declined' where id = p_bid;
  elsif p_action = 'counter' and p_counter > 0 then
    update public.market_bids set status = 'countered', counter = p_counter where id = p_bid;
  else raise exception 'unbekannte Aktion'; end if;
end $$;

-- Käufer: Gegenangebot annehmen oder ablehnen
create or replace function public.pm_respond(p_bid uuid, p_accept boolean)
returns void language plpgsql security definer set search_path = '' as $$
declare b public.market_bids; o public.market_offers;
begin
  select * into b from public.market_bids where id = p_bid;
  if not found or not public.dir_mine(b.bidder) or b.status <> 'countered' then raise exception 'not allowed'; end if;
  select * into o from public.market_offers where id = b.offer;
  if p_accept and o.status = 'open' then
    update public.market_bids set status = 'accepted', amount = b.counter where id = p_bid;
    update public.market_bids set status = 'declined' where offer = o.id and id <> p_bid and status in ('open','countered');
    update public.market_offers set status = 'sold', buyer = b.bidder, price = b.counter where id = o.id;
  else
    update public.market_bids set status = 'declined' where id = p_bid;
  end if;
end $$;

-- Abwicklung: Käufer hat abgeholt (picked), Verkäufer hat das Geld verbucht (paid)
create or replace function public.pm_done(p_bid uuid, p_what text)
returns void language plpgsql security definer set search_path = '' as $$
declare b public.market_bids; o public.market_offers;
begin
  select * into b from public.market_bids where id = p_bid;
  select * into o from public.market_offers where id = b.offer;
  if b.status <> 'accepted' then raise exception 'nicht angenommen'; end if;
  if p_what = 'picked' and public.dir_mine(b.bidder) then update public.market_bids set picked = true where id = p_bid;
  elsif p_what = 'paid' and public.dir_mine(o.seller) then update public.market_bids set paid = true where id = p_bid;
  else raise exception 'not allowed'; end if;
end $$;

-- ---------- Rechte ----------
revoke all on public.market_offers, public.market_bids from anon, authenticated;
grant select on public.market_offers, public.market_bids to authenticated;
revoke execute on function public.pm_list(text,text,text,jsonb,bigint,integer), public.pm_withdraw(uuid), public.pm_bid(uuid,text,text,bigint),
  public.pm_answer(uuid,text,bigint), public.pm_respond(uuid,boolean), public.pm_done(uuid,text) from public, anon;
grant execute on function public.pm_list(text,text,text,jsonb,bigint,integer), public.pm_withdraw(uuid), public.pm_bid(uuid,text,text,bigint),
  public.pm_answer(uuid,text,bigint), public.pm_respond(uuid,boolean), public.pm_done(uuid,text) to authenticated;

alter publication supabase_realtime add table public.market_offers, public.market_bids;
