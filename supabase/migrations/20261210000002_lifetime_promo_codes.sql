-- Allow admin-managed promo codes to grant lifetime access and stay available
-- until an administrator explicitly deactivates them.
alter table public.promo_codes
  alter column free_days drop not null,
  alter column max_redemptions drop not null,
  alter column created_by drop not null;

alter table public.promo_codes
  drop constraint promo_codes_free_days_check,
  drop constraint promo_codes_max_redemptions_check,
  add constraint promo_codes_free_days_check
    check (free_days is null or free_days between 1 and 365),
  add constraint promo_codes_max_redemptions_check
    check (max_redemptions is null or max_redemptions between 1 and 10000);

create or replace function public._plan_of(_uid uuid) returns text
language sql stable security definer set search_path = public as $$
  select coalesce((
    select s.plan_id
    from public.subscriptions s
    where s.user_id = _uid
      and s.status = 'active'
      and (
        s.expires_at > now()
        or (
          s.expires_at is null
          and exists (
            select 1
            from public.promo_code_redemptions r
            join public.promo_codes c on c.code = r.code
            where r.subscription_id = s.id and c.active
          )
        )
      )
    order by case s.plan_id when 'premium' then 2 else 1 end desc,
      s.expires_at desc nulls first
    limit 1
  ), 'free')
$$;
revoke execute on function public._plan_of(uuid) from public, anon, authenticated;

create or replace function public.get_my_plan() returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare p text; e timestamptz;
begin
  if auth.uid() is null then raise exception 'Not signed in'; end if;
  p := public._plan_of(auth.uid());
  if exists (
    select 1
    from public.subscriptions s
    where s.user_id = auth.uid()
      and s.status = 'active'
      and s.plan_id = p
      and s.expires_at is null
      and exists (
        select 1
        from public.promo_code_redemptions r
        join public.promo_codes c on c.code = r.code
        where r.subscription_id = s.id and c.active
      )
  ) then
    e := null;
  else
    select max(s.expires_at) into e
    from public.subscriptions s
    where s.user_id = auth.uid()
      and s.status = 'active'
      and s.plan_id = p
      and s.expires_at > now();
  end if;
  return jsonb_build_object(
    'plan', p, 'expires_at', e,
    'page_limit', public.plan_page_limit(p),
    'album_limit', public.plan_album_limit(p),
    'sticker_access', case p when 'premium' then 'unlimited' when 'plus' then 'expanded' else 'limited' end
  );
end $$;
grant execute on function public.get_my_plan() to authenticated;

create or replace function public.get_plan_for_user(_uid uuid) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare p text; e timestamptz;
begin
  p := public._plan_of(_uid);
  if exists (
    select 1
    from public.subscriptions s
    where s.user_id = _uid
      and s.status = 'active'
      and s.plan_id = p
      and s.expires_at is null
      and exists (
        select 1
        from public.promo_code_redemptions r
        join public.promo_codes c on c.code = r.code
        where r.subscription_id = s.id and c.active
      )
  ) then
    e := null;
  else
    select max(s.expires_at) into e
    from public.subscriptions s
    where s.user_id = _uid
      and s.status = 'active'
      and s.plan_id = p
      and s.expires_at > now();
  end if;
  return jsonb_build_object('plan', p, 'expires_at', e);
end $$;
revoke execute on function public.get_plan_for_user(uuid) from public, anon, authenticated;
grant execute on function public.get_plan_for_user(uuid) to service_role;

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

  if promo.max_redemptions is not null then
    select count(*) into redeemed_count
    from public.promo_code_redemptions
    where code = promo.code;
    if redeemed_count >= promo.max_redemptions then
      raise exception 'Promo code redemption limit reached';
    end if;
  end if;

  select max(s.expires_at) into start_at
  from public.subscriptions s
  where s.user_id = _user_id
    and s.plan_id = promo.plan_id
    and s.status = 'active'
    and s.expires_at > now();
  start_at := coalesce(start_at, now());
  end_at := case
    when promo.free_days is null then null
    else start_at + make_interval(days => promo.free_days)
  end;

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

insert into public.promo_codes (
  code, plan_id, free_days, max_redemptions, starts_at, expires_at, active, created_by
)
values (
  'FOR-U<3', 'premium', null, null, now(), null, true, null
)
on conflict (code) do nothing;
