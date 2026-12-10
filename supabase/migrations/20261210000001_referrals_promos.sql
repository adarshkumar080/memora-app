-- Referral attribution, reward coupons, admin-issued subscription codes, and
-- payment linkage. Referral conversion is recorded only after server-side
-- verification of the new account's confirmed email.
create table public.referral_codes (
  user_id uuid primary key references auth.users(id) on delete cascade,
  code text not null unique check (code = upper(code)),
  created_at timestamptz not null default now()
);

create table public.referral_conversions (
  referred_user_id uuid primary key references auth.users(id) on delete cascade,
  referrer_user_id uuid not null references auth.users(id) on delete cascade,
  referral_code text not null references public.referral_codes(code),
  verified_at timestamptz not null default now(),
  check (referred_user_id <> referrer_user_id)
);
create index on public.referral_conversions (referrer_user_id, verified_at);

create table public.referral_rewards (
  id uuid primary key default gen_random_uuid(),
  referrer_user_id uuid not null references auth.users(id) on delete cascade,
  conversion_user_id uuid not null unique references public.referral_conversions(referred_user_id) on delete cascade,
  coupon_code text not null unique,
  discount_percent integer not null check (discount_percent between 5 and 10),
  expires_at timestamptz not null default now() + interval '180 days',
  redeemed_at timestamptz,
  reserved_order_id text unique,
  reserved_until timestamptz,
  created_at timestamptz not null default now()
);
create index on public.referral_rewards (referrer_user_id, redeemed_at, expires_at);

create table public.referral_milestone_rewards (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  milestone integer not null check (milestone = 15),
  subscription_id uuid references public.subscriptions(id) on delete set null,
  created_at timestamptz not null default now(),
  unique (user_id, milestone)
);

create table public.promo_codes (
  code text primary key check (code = upper(code)),
  plan_id text not null check (plan_id in ('plus', 'premium')),
  free_days integer not null check (free_days between 1 and 365),
  max_redemptions integer not null check (max_redemptions between 1 and 10000),
  starts_at timestamptz not null default now(),
  expires_at timestamptz,
  active boolean not null default true,
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now()
);

create table public.promo_code_redemptions (
  id uuid primary key default gen_random_uuid(),
  code text not null references public.promo_codes(code),
  user_id uuid not null references auth.users(id) on delete cascade,
  subscription_id uuid not null references public.subscriptions(id),
  redeemed_at timestamptz not null default now(),
  unique (code, user_id)
);
create index on public.promo_code_redemptions (code);

alter table public.payments add column referral_reward_id uuid references public.referral_rewards(id);
alter table public.payments add column promo_code text;

grant select on public.referral_codes, public.referral_conversions,
  public.referral_rewards, public.referral_milestone_rewards,
  public.promo_code_redemptions to authenticated;
grant all on public.referral_codes, public.referral_conversions,
  public.referral_rewards, public.referral_milestone_rewards,
  public.promo_codes, public.promo_code_redemptions to service_role;

alter table public.referral_codes enable row level security;
alter table public.referral_conversions enable row level security;
alter table public.referral_rewards enable row level security;
alter table public.referral_milestone_rewards enable row level security;
alter table public.promo_codes enable row level security;
alter table public.promo_code_redemptions enable row level security;

create policy "read own referral code" on public.referral_codes for select to authenticated
  using (user_id = auth.uid());
create policy "read own referral conversions" on public.referral_conversions for select to authenticated
  using (referrer_user_id = auth.uid());
create policy "read own referral rewards" on public.referral_rewards for select to authenticated
  using (referrer_user_id = auth.uid());
create policy "read own referral milestones" on public.referral_milestone_rewards for select to authenticated
  using (user_id = auth.uid());
create policy "read own promo redemptions" on public.promo_code_redemptions for select to authenticated
  using (user_id = auth.uid());

create or replace function public.record_verified_referral(_new_user_id uuid, _code text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  referrer uuid;
  conversion_count integer;
  reward_code text;
  reward_percent integer;
  reward_created boolean := false;
  milestone_created boolean := false;
  sub_id uuid;
  start_at timestamptz;
begin
  select user_id into referrer
  from public.referral_codes
  where code = upper(trim(_code));

  if referrer is null or referrer = _new_user_id then
    return jsonb_build_object('recorded', false);
  end if;

  insert into public.referral_conversions (referred_user_id, referrer_user_id, referral_code)
  values (_new_user_id, referrer, upper(trim(_code)))
  on conflict (referred_user_id) do nothing;

  if found then
    reward_percent := 5 + floor(random() * 6)::integer;
    reward_code := 'MEM' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10));
    insert into public.referral_rewards (
      referrer_user_id, conversion_user_id, coupon_code, discount_percent
    ) values (referrer, _new_user_id, reward_code, reward_percent);
    reward_created := true;
  end if;

  select count(*) into conversion_count
  from public.referral_conversions
  where referrer_user_id = referrer;

  if conversion_count >= 15 then
    select max(expires_at) into start_at
    from public.subscriptions
    where user_id = referrer and plan_id = 'premium'
      and status = 'active' and expires_at > now();
    start_at := coalesce(start_at, now());

    insert into public.subscriptions (
      user_id, plan_id, status, amount, original_amount, currency,
      started_at, expires_at
    ) values (
      referrer, 'premium', 'active', 0, 0, 'INR',
      start_at, start_at + interval '3 months'
    ) returning id into sub_id;

    insert into public.referral_milestone_rewards (user_id, milestone, subscription_id)
    values (referrer, 15, sub_id)
    on conflict (user_id, milestone) do nothing;
    milestone_created := found;

    if not milestone_created then
      delete from public.subscriptions where id = sub_id;
    end if;
  end if;

  return jsonb_build_object(
    'recorded', reward_created,
    'referral_count', conversion_count,
    'discount_percent', case when reward_created then reward_percent else null end,
    'coupon_code', case when reward_created then reward_code else null end,
    'premium_milestone_awarded', milestone_created
  );
end $$;
revoke execute on function public.record_verified_referral(uuid, text) from public, anon, authenticated;
grant execute on function public.record_verified_referral(uuid, text) to service_role;

create or replace function public.reserve_referral_reward(
  _user_id uuid,
  _coupon_code text,
  _order_id text
)
returns table (reward_id uuid, discount_percent integer)
language plpgsql security definer set search_path = public as $$
begin
  return query
  update public.referral_rewards r
  set reserved_order_id = _order_id,
      reserved_until = now() + interval '1 hour'
  where r.referrer_user_id = _user_id
    and r.coupon_code = upper(trim(_coupon_code))
    and r.redeemed_at is null
    and r.expires_at > now()
    and (r.reserved_order_id is null or r.reserved_until <= now())
  returning r.id, r.discount_percent;

  if not found then
    raise exception 'Referral discount is invalid, expired, used, or reserved';
  end if;
end $$;
revoke execute on function public.reserve_referral_reward(uuid, text, text) from public, anon, authenticated;
grant execute on function public.reserve_referral_reward(uuid, text, text) to service_role;

create or replace function public.redeem_promo_code(_user_id uuid, _code text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  promo public.promo_codes;
  redeemed_count integer;
  start_at timestamptz;
  sub_id uuid;
  end_at timestamptz;
begin
  select * into promo
  from public.promo_codes
  where code = upper(trim(_code))
  for update;

  if not found or not promo.active or promo.starts_at > now()
     or (promo.expires_at is not null and promo.expires_at <= now()) then
    raise exception 'Promo code is invalid or expired';
  end if;

  if exists (
    select 1 from public.promo_code_redemptions
    where code = promo.code and user_id = _user_id
  ) then
    raise exception 'Promo code has already been used by this account';
  end if;

  select count(*) into redeemed_count
  from public.promo_code_redemptions
  where code = promo.code;
  if redeemed_count >= promo.max_redemptions then
    raise exception 'Promo code redemption limit reached';
  end if;

  select max(expires_at) into start_at
  from public.subscriptions
  where user_id = _user_id and plan_id = promo.plan_id
    and status = 'active' and expires_at > now();
  start_at := coalesce(start_at, now());
  end_at := start_at + make_interval(days => promo.free_days);

  insert into public.subscriptions (
    user_id, plan_id, status, amount, original_amount, currency, started_at, expires_at
  ) values (
    _user_id, promo.plan_id, 'active', 0, 0, 'INR', start_at, end_at
  ) returning id into sub_id;

  insert into public.promo_code_redemptions (code, user_id, subscription_id)
  values (promo.code, _user_id, sub_id);

  return jsonb_build_object(
    'plan', promo.plan_id,
    'expires_at', end_at,
    'subscription_id', sub_id
  );
end $$;
revoke execute on function public.redeem_promo_code(uuid, text) from public, anon, authenticated;
grant execute on function public.redeem_promo_code(uuid, text) to service_role;

-- A reward is consumed in the same transaction that activates its paid order.
create or replace function public.activate_payment(_order_id text, _payment_id text, _method text)
returns uuid language plpgsql security definer set search_path = public as $$
declare
  pay public.payments;
  sub_id uuid;
  start_at timestamptz;
begin
  select * into pay from public.payments where razorpay_order_id = _order_id for update;
  if not found then raise exception 'Unknown order %', _order_id; end if;
  select id into sub_id from public.subscriptions where razorpay_order_id = _order_id;
  if sub_id is not null then return sub_id; end if;
  if pay.status = 'refunded' then return null; end if;

  if pay.referral_reward_id is not null then
    update public.referral_rewards
    set redeemed_at = now(), reserved_order_id = null, reserved_until = null
    where id = pay.referral_reward_id
      and referrer_user_id = pay.user_id
      and reserved_order_id = _order_id
      and redeemed_at is null
      and expires_at > now();
    if not found then raise exception 'Referral discount is no longer available'; end if;
  end if;

  select max(expires_at) into start_at from public.subscriptions
  where user_id = pay.user_id and plan_id = pay.plan_id
    and status = 'active' and expires_at > now();
  start_at := coalesce(start_at, now());
  insert into public.subscriptions (
    user_id, plan_id, status, amount, original_amount, currency,
    razorpay_order_id, razorpay_payment_id, started_at, expires_at, student_discount
  ) values (
    pay.user_id, pay.plan_id, 'active', pay.amount, pay.original_amount, pay.currency,
    _order_id, _payment_id, now(), start_at + interval '30 days', pay.student_discount
  ) on conflict (razorpay_order_id) do nothing
  returning id into sub_id;

  if sub_id is null then
    select id into sub_id from public.subscriptions where razorpay_order_id = _order_id;
  end if;
  update public.payments
  set status = 'paid', razorpay_payment_id = _payment_id,
      payment_method = coalesce(_method, payment_method),
      subscription_id = sub_id, failure_reason = null
  where id = pay.id;
  return sub_id;
end $$;
revoke execute on function public.activate_payment(text, text, text) from public, anon, authenticated;
grant execute on function public.activate_payment(text, text, text) to service_role;
