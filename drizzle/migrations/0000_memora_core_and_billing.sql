-- Roles
create type public.app_role as enum ('admin', 'user');
create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  role public.app_role not null,
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;
create policy "read own roles" on public.user_roles for select to authenticated using (user_id = auth.uid());

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean language sql stable security definer set search_path = public
as $$ select exists (select 1 from public.user_roles where user_id = _user_id and role = _role) $$;

create or replace function public.touch_updated_at() returns trigger language plpgsql set search_path = public
as $$ begin new.updated_at = now(); return new; end $$;

-- Subscriptions & payments
create table public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  plan_id text not null check (plan_id in ('plus','premium')),
  status text not null default 'pending' check (status in ('active','expired','cancelled','payment_failed','pending')),
  amount integer not null,
  original_amount integer not null,
  currency text not null default 'INR',
  razorpay_order_id text unique,
  razorpay_payment_id text,
  started_at timestamptz,
  expires_at timestamptz,
  student_discount boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select on public.subscriptions to authenticated;
grant all on public.subscriptions to service_role;
alter table public.subscriptions enable row level security;
create policy "own or admin subs" on public.subscriptions for select to authenticated
  using (user_id = auth.uid() or public.has_role(auth.uid(), 'admin'));
create trigger subs_touch before update on public.subscriptions for each row execute function public.touch_updated_at();
create index on public.subscriptions (user_id, status, expires_at);

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  subscription_id uuid references public.subscriptions(id) on delete set null,
  plan_id text not null check (plan_id in ('plus','premium')),
  razorpay_order_id text not null unique,
  razorpay_payment_id text,
  amount integer not null,
  original_amount integer not null,
  currency text not null default 'INR',
  status text not null default 'created' check (status in ('created','paid','failed','refunded')),
  payment_method text,
  student_discount boolean not null default false,
  failure_reason text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select on public.payments to authenticated;
grant all on public.payments to service_role;
alter table public.payments enable row level security;
create policy "own or admin payments" on public.payments for select to authenticated
  using (user_id = auth.uid() or public.has_role(auth.uid(), 'admin'));
create trigger payments_touch before update on public.payments for each row execute function public.touch_updated_at();

create table public.webhook_events (
  id text primary key,
  event text not null,
  received_at timestamptz not null default now()
);
grant all on public.webhook_events to service_role;
alter table public.webhook_events enable row level security;

-- Central entitlements
create or replace function public._plan_of(_uid uuid) returns text
language sql stable security definer set search_path = public as $$
  select coalesce((
    select plan_id from public.subscriptions
    where user_id = _uid and status = 'active' and expires_at > now()
    order by case plan_id when 'premium' then 2 else 1 end desc, expires_at desc limit 1
  ), 'free')
$$;
revoke execute on function public._plan_of(uuid) from public, anon, authenticated;

create or replace function public.plan_page_limit(_plan text) returns integer language sql immutable as $$
  select case _plan when 'premium' then 20 when 'plus' then 10 else 5 end $$;
create or replace function public.plan_album_limit(_plan text) returns integer language sql immutable as $$
  select case _plan when 'free' then 1 else null end $$;

create or replace function public.get_my_plan() returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare p text; e timestamptz;
begin
  if auth.uid() is null then raise exception 'Not signed in'; end if;
  p := public._plan_of(auth.uid());
  select max(expires_at) into e from public.subscriptions
    where user_id = auth.uid() and status = 'active' and plan_id = p and expires_at > now();
  return jsonb_build_object(
    'plan', p, 'expires_at', e,
    'page_limit', public.plan_page_limit(p),
    'album_limit', public.plan_album_limit(p),
    'sticker_access', case p when 'premium' then 'unlimited' when 'plus' then 'expanded' else 'limited' end
  );
end $$;
grant execute on function public.get_my_plan() to authenticated;

-- Idempotent activation, service role only
create or replace function public.activate_payment(_order_id text, _payment_id text, _method text)
returns uuid language plpgsql security definer set search_path = public as $$
declare pay public.payments; sub_id uuid; start_at timestamptz;
begin
  select * into pay from public.payments where razorpay_order_id = _order_id for update;
  if not found then raise exception 'Unknown order %', _order_id; end if;
  select id into sub_id from public.subscriptions where razorpay_order_id = _order_id;
  if sub_id is not null then return sub_id; end if;
  if pay.status = 'refunded' then return null; end if;
  select max(expires_at) into start_at from public.subscriptions
    where user_id = pay.user_id and plan_id = pay.plan_id and status = 'active' and expires_at > now();
  start_at := coalesce(start_at, now());
  insert into public.subscriptions (user_id, plan_id, status, amount, original_amount, currency,
    razorpay_order_id, razorpay_payment_id, started_at, expires_at, student_discount)
  values (pay.user_id, pay.plan_id, 'active', pay.amount, pay.original_amount, pay.currency,
    _order_id, _payment_id, now(), start_at + interval '30 days', pay.student_discount)
  on conflict (razorpay_order_id) do nothing
  returning id into sub_id;
  if sub_id is null then select id into sub_id from public.subscriptions where razorpay_order_id = _order_id; end if;
  update public.payments set status = 'paid', razorpay_payment_id = _payment_id,
    payment_method = coalesce(_method, payment_method), subscription_id = sub_id, failure_reason = null
  where id = pay.id;
  return sub_id;
end $$;
revoke execute on function public.activate_payment(text, text, text) from public, anon, authenticated;
grant execute on function public.activate_payment(text, text, text) to service_role;

-- Albums
create table public.albums (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid(),
  title text not null check (char_length(title) between 1 and 80),
  cover_color text not null default 'electric',
  invite_code text not null unique default substr(md5(random()::text || clock_timestamp()::text), 1, 12),
  created_at timestamptz not null default now()
);
create table public.album_members (
  album_id uuid not null references public.albums(id) on delete cascade,
  user_id uuid not null,
  role text not null default 'editor',
  joined_at timestamptz not null default now(),
  primary key (album_id, user_id)
);
grant select, insert, update, delete on public.albums to authenticated;
grant select, delete on public.album_members to authenticated;
grant all on public.albums, public.album_members to service_role;

create or replace function public.is_album_member(_album uuid, _uid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.album_members where album_id = _album and user_id = _uid) $$;

alter table public.albums enable row level security;
alter table public.album_members enable row level security;
create policy "members read albums" on public.albums for select to authenticated using (public.is_album_member(id, auth.uid()) or owner_id = auth.uid());
create policy "create own albums" on public.albums for insert to authenticated with check (owner_id = auth.uid());
create policy "owner updates album" on public.albums for update to authenticated using (owner_id = auth.uid()) with check (owner_id = auth.uid());
create policy "owner deletes album" on public.albums for delete to authenticated using (owner_id = auth.uid());
create policy "members read members" on public.album_members for select to authenticated using (public.is_album_member(album_id, auth.uid()));
create policy "leave or owner removes" on public.album_members for delete to authenticated
  using (user_id = auth.uid() or exists (select 1 from public.albums a where a.id = album_id and a.owner_id = auth.uid()));

create or replace function public.enforce_album_limit() returns trigger
language plpgsql security definer set search_path = public as $$
declare p text; lim integer; cnt integer;
begin
  p := public._plan_of(new.owner_id);
  lim := public.plan_album_limit(p);
  if lim is not null then
    select count(*) into cnt from public.albums where owner_id = new.owner_id;
    if cnt >= lim then raise exception 'ALBUM_LIMIT:%:%', p, lim; end if;
  end if;
  return new;
end $$;
create trigger albums_limit before insert on public.albums for each row execute function public.enforce_album_limit();

create or replace function public.add_owner_member() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.album_members (album_id, user_id, role) values (new.id, new.owner_id, 'owner') on conflict do nothing;
  return new;
end $$;
create trigger albums_owner after insert on public.albums for each row execute function public.add_owner_member();

create or replace function public.join_album(_code text) returns uuid
language plpgsql security definer set search_path = public as $$
declare aid uuid;
begin
  if auth.uid() is null then raise exception 'Not signed in'; end if;
  select id into aid from public.albums where invite_code = _code;
  if aid is null then raise exception 'Invite not found'; end if;
  insert into public.album_members (album_id, user_id) values (aid, auth.uid()) on conflict do nothing;
  return aid;
end $$;
grant execute on function public.join_album(text) to authenticated;

-- Profiles
create table public.profiles (
  id uuid primary key,
  email text,
  display_name text,
  created_at timestamptz not null default now()
);
grant select, insert, update on public.profiles to authenticated;
grant all on public.profiles to service_role;
alter table public.profiles enable row level security;
create or replace function public.shares_album_with(_other uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.album_members a join public.album_members b on a.album_id = b.album_id
    where a.user_id = auth.uid() and b.user_id = _other) $$;
create policy "read self or collaborators" on public.profiles for select to authenticated
  using (id = auth.uid() or public.shares_album_with(id) or public.has_role(auth.uid(), 'admin'));
create policy "insert self" on public.profiles for insert to authenticated with check (id = auth.uid());
create policy "update self" on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

-- Pages
create table public.pages (
  id uuid primary key default gen_random_uuid(),
  album_id uuid not null references public.albums(id) on delete cascade,
  position integer not null default 0,
  background text not null default 'paper',
  created_at timestamptz not null default now()
);
grant select, insert, update, delete on public.pages to authenticated;
grant all on public.pages to service_role;
alter table public.pages enable row level security;
create policy "members manage pages" on public.pages for all to authenticated
  using (public.is_album_member(album_id, auth.uid())) with check (public.is_album_member(album_id, auth.uid()));

create or replace function public.enforce_page_limit() returns trigger
language plpgsql security definer set search_path = public as $$
declare owner uuid; p text; lim integer; cnt integer;
begin
  select owner_id into owner from public.albums where id = new.album_id for update;
  p := public._plan_of(owner);
  lim := public.plan_page_limit(p);
  select count(*), coalesce(max(position), 0) + 1 into cnt, new.position from public.pages where album_id = new.album_id;
  if cnt >= lim then raise exception 'PAGE_LIMIT:%:%', p, lim; end if;
  return new;
end $$;
create trigger pages_limit before insert on public.pages for each row execute function public.enforce_page_limit();

-- Stickers catalog
create table public.stickers (
  id text primary key,
  emoji text not null,
  label text not null,
  tier text not null check (tier in ('basic','plus','premium')),
  sort integer not null default 0
);
grant select on public.stickers to authenticated;
grant all on public.stickers to service_role;
alter table public.stickers enable row level security;
create policy "anyone signed in reads stickers" on public.stickers for select to authenticated using (true);
insert into public.stickers (id, emoji, label, tier, sort) values
 ('heart','❤️','Heart','basic',1),('star','⭐','Star','basic',2),('sun','☀️','Sun','basic',3),('flower','🌸','Blossom','basic',4),
 ('camera','📷','Camera','basic',5),('smile','😊','Smile','basic',6),
 ('balloon','🎈','Balloon','plus',10),('cake','🎂','Cake','plus',11),('plane','✈️','Plane','plus',12),('palm','🌴','Palm','plus',13),
 ('music','🎵','Music','plus',14),('rainbow','🌈','Rainbow','plus',15),('gift','🎁','Gift','plus',16),('coffee','☕','Coffee','plus',17),
 ('crown','👑','Crown','premium',20),('sparkles','✨','Sparkles','premium',21),('gem','💎','Gem','premium',22),('moon','🌙','Moon','premium',23),
 ('butterfly','🦋','Butterfly','premium',24),('fireworks','🎆','Fireworks','premium',25),('trophy','🏆','Trophy','premium',26),('rose','🌹','Rose','premium',27);

-- Page elements
create table public.elements (
  id uuid primary key default gen_random_uuid(),
  album_id uuid not null references public.albums(id) on delete cascade,
  page_id uuid not null references public.pages(id) on delete cascade,
  kind text not null check (kind in ('text','photo','sticker')),
  content text not null default '',
  x real not null default 10, y real not null default 10,
  w real not null default 30, h real not null default 20,
  rotation real not null default 0,
  z integer not null default 0,
  created_by uuid not null default auth.uid(),
  updated_at timestamptz not null default now()
);
grant select, insert, update, delete on public.elements to authenticated;
grant all on public.elements to service_role;
alter table public.elements enable row level security;
create policy "members manage elements" on public.elements for all to authenticated
  using (public.is_album_member(album_id, auth.uid())) with check (public.is_album_member(album_id, auth.uid()));
create trigger elements_touch before update on public.elements for each row execute function public.touch_updated_at();

create or replace function public.enforce_sticker_access() returns trigger
language plpgsql security definer set search_path = public as $$
declare t text; p text;
begin
  if new.kind <> 'sticker' then return new; end if;
  if tg_op = 'UPDATE' and new.content = old.content then return new; end if;
  select tier into t from public.stickers where id = new.content;
  if t is null then raise exception 'Unknown sticker'; end if;
  p := public._plan_of(auth.uid());
  if (t = 'plus' and p = 'free') or (t = 'premium' and p <> 'premium') then
    raise exception 'STICKER_LOCKED:%', t;
  end if;
  return new;
end $$;
create trigger elements_sticker before insert or update on public.elements for each row execute function public.enforce_sticker_access();

-- Chat
create table public.messages (
  id uuid primary key default gen_random_uuid(),
  album_id uuid not null references public.albums(id) on delete cascade,
  user_id uuid not null default auth.uid(),
  body text not null check (char_length(body) between 1 and 2000),
  created_at timestamptz not null default now()
);
grant select, insert, delete on public.messages to authenticated;
grant all on public.messages to service_role;
alter table public.messages enable row level security;
create policy "members read chat" on public.messages for select to authenticated using (public.is_album_member(album_id, auth.uid()));
create policy "members post chat" on public.messages for insert to authenticated
  with check (user_id = auth.uid() and public.is_album_member(album_id, auth.uid()));
create policy "delete own message" on public.messages for delete to authenticated using (user_id = auth.uid());

-- Student verification
create table public.student_verifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique default auth.uid(),
  student_name text not null check (char_length(student_name) between 1 and 120),
  institution text not null check (char_length(institution) between 1 and 160),
  enrollment_no text,
  document_path text,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  reviewer_note text,
  submitted_at timestamptz not null default now(),
  reviewed_at timestamptz
);
grant select, insert, update on public.student_verifications to authenticated;
grant all on public.student_verifications to service_role;
alter table public.student_verifications enable row level security;
create policy "own or admin read" on public.student_verifications for select to authenticated
  using (user_id = auth.uid() or public.has_role(auth.uid(), 'admin'));
create policy "submit own pending" on public.student_verifications for insert to authenticated
  with check (user_id = auth.uid() and status = 'pending' and reviewed_at is null);
create policy "resubmit own" on public.student_verifications for update to authenticated
  using (user_id = auth.uid() and status <> 'approved')
  with check (user_id = auth.uid() and status = 'pending' and reviewed_at is null);
create policy "admin reviews" on public.student_verifications for update to authenticated
  using (public.has_role(auth.uid(), 'admin')) with check (public.has_role(auth.uid(), 'admin'));

alter publication supabase_realtime add table public.pages;
alter publication supabase_realtime add table public.elements;
alter publication supabase_realtime add table public.messages;