-- Real accounts with Supabase Auth.
--
-- Before: the app kept its own users table, and every function trusted a user id or restaurant id
--         sent by the phone, so anyone with the public key could act as anyone.
-- After:  * Accounts live in Supabase Auth (auth.users). public.profiles holds the app's details
--           (name, role, the restaurant an owner runs).
--         * Functions read the signed-in account from the request token (auth.uid()) and take no
--           user ids. Business functions only work for the owner of that restaurant.
--         * Row level security limits passes, orders and individual ratings to the diner and the
--           restaurant's owner. Live updates follow the same rules.
--         * Rating totals stay public: dishes keep running totals, so rankings never need to read
--           individual ratings.
--         * Only the functions the app calls can be called, and new functions start private.
-- Existing accounts carry over with the same email and password (both systems use bcrypt).
-- Demo-only helpers (Reset demo data, Test scan) live in supabase/seed.sql, never in production.

-- ---------------------------------------------------------------------------------------
-- Profiles
-- ---------------------------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  name text not null default '',
  handle text not null default '',
  city text not null default 'Salem, OR',
  avatar text,
  role text not null default 'diner' check (role in ('diner', 'owner')),
  -- The restaurant an owner runs (set once by create_business).
  restaurant_id text references public.restaurants (id) on delete set null,
  created_at timestamptz not null default now()
);
create index profiles_by_restaurant on public.profiles (restaurant_id);

-- ---------------------------------------------------------------------------------------
-- Move existing accounts into Supabase Auth. Old text ids map to stable uuids (md5 of the old
-- id), so passes, orders and ratings follow their owner. Nothing to move on a fresh database.
-- ---------------------------------------------------------------------------------------
insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, recovery_token, email_change_token_new, email_change,
  email_change_token_current, phone_change, phone_change_token, reauthentication_token
)
select
  '00000000-0000-0000-0000-000000000000', md5(u.id)::uuid, 'authenticated', 'authenticated',
  lower(u.email), u.password_hash, now(),
  '{"provider": "email", "providers": ["email"]}'::jsonb,
  jsonb_build_object('name', u.name, 'role', u.role), u.created_at, now(),
  '', '', '', '', '', '', '', ''
from public.users u
where not exists (select 1 from auth.users a where lower(a.email) = lower(u.email));

insert into auth.identities (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
select
  gen_random_uuid(), a.id, a.id::text,
  jsonb_build_object('sub', a.id::text, 'email', a.email, 'email_verified', true),
  'email', now(), now(), now()
from public.users u
join auth.users a on a.id = md5(u.id)::uuid
where not exists (select 1 from auth.identities i where i.user_id = a.id and i.provider = 'email');

insert into public.profiles (id, name, handle, city, avatar, role, restaurant_id, created_at)
select md5(u.id)::uuid, u.name, u.handle, u.city, u.avatar, u.role, u.restaurant_id, u.created_at
from public.users u
join auth.users a on a.id = md5(u.id)::uuid;

-- Rows whose account couldn't move (none expected) would break the new foreign keys.
delete from public.reviews r where not exists (select 1 from public.profiles p where p.id = md5(r.user_id)::uuid);
delete from public.passes x where not exists (select 1 from public.profiles p where p.id = md5(x.user_id)::uuid);
delete from public.orders o where not exists (select 1 from public.profiles p where p.id = md5(o.user_id)::uuid);

alter table public.passes drop constraint passes_user_id_fkey;
alter table public.passes alter column user_id type uuid using md5(user_id)::uuid;
alter table public.passes add constraint passes_user_id_fkey foreign key (user_id) references public.profiles (id) on delete cascade;

alter table public.orders drop constraint orders_user_id_fkey;
alter table public.orders alter column user_id type uuid using md5(user_id)::uuid;
alter table public.orders add constraint orders_user_id_fkey foreign key (user_id) references public.profiles (id) on delete cascade;

alter table public.reviews drop constraint reviews_user_id_fkey;
alter table public.reviews alter column user_id type uuid using md5(user_id)::uuid;
alter table public.reviews add constraint reviews_user_id_fkey foreign key (user_id) references public.profiles (id) on delete cascade;

-- Indexes for foreign keys flagged by Supabase's performance checks.
create index orders_by_user on public.orders (user_id);
create index orders_by_pass on public.orders (pass_id);
create index passes_by_dish on public.passes (dish_id);
create index order_items_by_dish on public.order_items (dish_id);

-- ---------------------------------------------------------------------------------------
-- Retire the old account system and every function that took ids from the phone.
-- ---------------------------------------------------------------------------------------
drop function if exists public.sign_in(text, text, text);
drop function if exists public.get_user(text);
drop function if exists public.user_json(text);
drop function if exists public.create_business(jsonb);
drop function if exists public.create_pass(text, text, text);
drop function if exists public.list_passes(text);
drop function if exists public.get_pass(text);
drop function if exists public.find_pass(text);
drop function if exists public.verify_purchase(text, text[], text);
drop function if exists public.get_order(text);
drop function if exists public.submit_reviews(text, text, jsonb);
drop function if exists public.list_my_reviews(text);
drop function if exists public.business_dashboard(text);
drop function if exists public.business_menu(text);
drop function if exists public.dish_across_restaurants(text, text);
drop function if exists public.restaurant_detail(text, text);
drop function if exists public.dish_json(text, text);
drop function if exists public.pass_json(uuid);
drop function if exists public.reset_demo(); -- demo-only now: recreated by supabase/seed.sql
drop table public.users;

-- ---------------------------------------------------------------------------------------
-- Public rating totals. Each dish keeps a running total of app ratings, so rankings and the
-- dish_stats view never read individual ratings (which are now private).
-- ---------------------------------------------------------------------------------------
alter table public.dishes
  add column review_sum integer not null default 0,
  add column review_count integer not null default 0;

update public.dishes d
set review_sum = t.total, review_count = t.n
from (select dish_id, sum(rating)::integer as total, count(*)::integer as n from public.reviews group by dish_id) t
where t.dish_id = d.id;

create function public.track_review_totals() returns trigger
language plpgsql set search_path = public, pg_temp as $$
begin
  if tg_op in ('UPDATE', 'DELETE') then
    update dishes set review_sum = review_sum - old.rating, review_count = review_count - 1 where id = old.dish_id;
  end if;
  if tg_op in ('INSERT', 'UPDATE') then
    update dishes set review_sum = review_sum + new.rating, review_count = review_count + 1 where id = new.dish_id;
  end if;
  return null;
end;
$$;

create trigger reviews_track_totals
after insert or update of rating, dish_id or delete on public.reviews
for each row execute function public.track_review_totals();

-- Live rating per dish: the seeded starting ratings plus every rating saved in the app.
create or replace view public.dish_stats with (security_invoker = true) as
select
  d.id,
  d.restaurant_id,
  d.name,
  d.description,
  d.price_cents,
  d.image,
  (d.seed_rating_count + d.review_count)::integer as rating_count,
  case
    when d.seed_rating_count + d.review_count = 0 then 0::float8
    else ((d.seed_rating_sum + d.review_sum) / (d.seed_rating_count + d.review_count))::float8
  end as avg_rating
from public.dishes d;

-- ---------------------------------------------------------------------------------------
-- Who can read what
-- ---------------------------------------------------------------------------------------

-- The restaurant the signed-in owner runs (null for diners and guests). Used by the rules below.
create function public.my_restaurant() returns text
language sql stable security definer set search_path = public, pg_temp as $$
  select restaurant_id from profiles where id = auth.uid() and role = 'owner'
$$;

alter table public.profiles enable row level security;
create policy "People read their own profile" on public.profiles
  for select to authenticated using (id = (select auth.uid()));

drop policy "Anyone can read passes" on public.passes;
drop policy "Anyone can read orders" on public.orders;
drop policy "Anyone can read order items" on public.order_items;
drop policy "Anyone can read reviews" on public.reviews;

create policy "The diner and the restaurant read passes" on public.passes
  for select to authenticated
  using (user_id = (select auth.uid()) or restaurant_id = (select public.my_restaurant()));

create policy "The diner and the restaurant read orders" on public.orders
  for select to authenticated
  using (user_id = (select auth.uid()) or restaurant_id = (select public.my_restaurant()));

create policy "The diner and the restaurant read order items" on public.order_items
  for select to authenticated
  using (exists (
    select 1 from public.orders o
    where o.id = order_id
      and (o.user_id = (select auth.uid()) or o.restaurant_id = (select public.my_restaurant()))
  ));

create policy "The diner and the restaurant read ratings" on public.reviews
  for select to authenticated
  using (user_id = (select auth.uid()) or restaurant_id = (select public.my_restaurant()));

revoke select on public.passes, public.orders, public.order_items, public.reviews from anon;
grant select on public.profiles to authenticated;

-- ---------------------------------------------------------------------------------------
-- New accounts: every Supabase Auth sign-up gets a profile. role 'owner' comes from business
-- sign-up; an owner only runs a restaurant once create_business succeeds.
-- ---------------------------------------------------------------------------------------
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public, pg_temp as $$
declare
  v_name text := left(trim(coalesce(new.raw_user_meta_data ->> 'name', '')), 80);
begin
  insert into public.profiles (id, name, handle, role)
  values (
    new.id,
    v_name,
    case when v_name = '' then '' else '@' || lower(regexp_replace(v_name, '[^A-Za-z0-9]+', '', 'g')) end,
    case when new.raw_user_meta_data ->> 'role' = 'owner' then 'owner' else 'diner' end
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------------------
-- Internal helpers (only called from the functions below)
-- ---------------------------------------------------------------------------------------
create function public.profile_json(p_id uuid) returns jsonb
language sql stable set search_path = public as $$
  select jsonb_build_object(
    'id', p.id, 'email', a.email, 'name', p.name, 'handle', p.handle, 'city', p.city,
    'avatar', p.avatar, 'role', p.role, 'restaurant_id', p.restaurant_id
  )
  from profiles p
  join auth.users a on a.id = p.id
  where p.id = p_id
$$;

-- A dish with live rating, plus the given diner's own rating and whether they hold a pass.
create function public.dish_json(p_dish text, p_user uuid) returns jsonb
language sql stable set search_path = public as $$
  select to_jsonb(ds) || jsonb_build_object(
    'my_rating', (
      select rv.rating from reviews rv
      where rv.dish_id = ds.id and rv.user_id = p_user
      order by rv.created_at desc
      limit 1
    ),
    'has_pass', case when exists (
      select 1 from passes p where p.dish_id = ds.id and p.user_id = p_user and p.status = 'active'
    ) then 1 else 0 end
  )
  from dish_stats ds
  where ds.id = p_dish
$$;

create function public.pass_json(p_id uuid) returns jsonb
language sql stable set search_path = public as $$
  select jsonb_build_object(
    'id', p.id,
    'code', p.code,
    'status', p.status,
    'order_id', p.order_id,
    'created_at', p.created_at,
    'restaurant_id', p.restaurant_id,
    'restaurant_name', r.name,
    'restaurant_emoji', r.emoji,
    'address', r.address,
    'dish_id', p.dish_id,
    'dish_name', d.name,
    'user_id', p.user_id,
    'user_name', u.name,
    'verified_at', o.verified_at,
    'item_count', (select count(*) from order_items oi where oi.order_id = p.order_id)::integer,
    'rated_count', (select count(*) from reviews rv where rv.order_id = p.order_id)::integer
  )
  from passes p
  join restaurants r on r.id = p.restaurant_id
  join dishes d on d.id = p.dish_id
  join profiles u on u.id = p.user_id
  left join orders o on o.id = p.order_id
  where p.id = p_id
$$;

-- A pass as the signed-in account may see it: in full for its diner and for the restaurant's
-- owner; another restaurant's owner only learns whose restaurant it is (for "This pass is for
-- …" at the register); anyone else gets null.
create function public.pass_for_caller(p_id uuid) returns jsonb
language sql stable set search_path = public as $$
  select case
    when p.user_id = auth.uid() or p.restaurant_id = my_restaurant() then pass_json(p.id)
    when my_restaurant() is not null then jsonb_build_object(
      'id', p.id, 'code', p.code, 'status', p.status, 'order_id', null, 'created_at', p.created_at,
      'restaurant_id', p.restaurant_id, 'restaurant_name', r.name, 'restaurant_emoji', r.emoji,
      'address', r.address, 'dish_id', p.dish_id, 'dish_name', d.name,
      'user_id', null, 'user_name', 'A Chomp diner', 'verified_at', null, 'item_count', 0, 'rated_count', 0
    )
  end
  from passes p
  join restaurants r on r.id = p.restaurant_id
  join dishes d on d.id = p.dish_id
  where p.id = p_id
$$;

-- Records every menu item bought on a pass and marks the pass verified. Callers check who may
-- do this (the restaurant's owner, or the diner's demo-only Test scan).
create function public.record_purchase(p_pass uuid, p_dishes text[]) returns jsonb
language plpgsql set search_path = public, pg_temp as $$
declare
  v_pass passes;
  v_order uuid;
begin
  select * into v_pass from passes where id = p_pass for update;
  if not found then
    raise exception 'Pass not found.';
  end if;
  if v_pass.status <> 'active' then
    return jsonb_build_object('order_id', v_pass.order_id, 'already', true);
  end if;
  if coalesce(array_length(p_dishes, 1), 0) = 0 then
    raise exception 'Select at least one item.';
  end if;
  if exists (
    select 1 from unnest(p_dishes) as x(dish_id)
    left join dishes d on d.id = x.dish_id and d.restaurant_id = v_pass.restaurant_id
    where d.id is null
  ) then
    raise exception 'Some of those items aren''t on this menu.';
  end if;

  insert into orders (pass_id, user_id, restaurant_id)
  values (v_pass.id, v_pass.user_id, v_pass.restaurant_id)
  returning id into v_order;

  insert into order_items (order_id, dish_id)
  select distinct v_order, x.dish_id from unnest(p_dishes) as x(dish_id);

  update passes set status = 'verified', order_id = v_order where id = v_pass.id;
  return jsonb_build_object('order_id', v_order, 'already', false);
end;
$$;

-- ---------------------------------------------------------------------------------------
-- App functions: browsing (open to guests). suggest_dishes, search_restaurants,
-- feed_restaurants and dish_standing are unchanged from the first migration.
-- ---------------------------------------------------------------------------------------

-- Every restaurant serving the dish, best rated first, with the signed-in diner's own rating.
create function public.dish_across_restaurants(p_name text) returns jsonb
language sql stable security definer set search_path = public, pg_temp as $$
  select coalesce(
    jsonb_agg(
      dish_json(ds.id, auth.uid()) || jsonb_build_object(
        'restaurant_name', r.name, 'restaurant_image', r.image, 'area', r.area, 'address', r.address,
        'distance', r.distance, 'emoji', r.emoji, 'hours', hours_json(r.id)
      )
      order by ds.avg_rating desc, ds.rating_count desc
    ),
    '[]'::jsonb
  )
  from dish_stats ds
  join restaurants r on r.id = ds.restaurant_id
  where lower(ds.name) = lower(p_name)
$$;

create function public.restaurant_detail(p_id text) returns jsonb
language sql stable security definer set search_path = public, pg_temp as $$
  select jsonb_build_object(
    'restaurant', to_jsonb(r) - 'is_seed' - 'created_at',
    'menu', coalesce(
      (select jsonb_agg(dish_json(ds.id, auth.uid()) order by ds.avg_rating desc, ds.rating_count desc)
       from dish_stats ds where ds.restaurant_id = r.id),
      '[]'::jsonb
    ),
    'hours', hours_json(r.id)
  )
  from restaurants r
  where r.id = p_id
$$;

-- ---------------------------------------------------------------------------------------
-- App functions: accounts
-- ---------------------------------------------------------------------------------------

-- The signed-in account (null for guests).
create function public.my_profile() returns jsonb
language sql stable security definer set search_path = public, pg_temp as $$
  select profile_json(auth.uid())
$$;

-- Business sign-up, step 2: the owner has just created their login (Supabase Auth sign-up
-- with role "owner"); this creates their restaurant, its hours and menu.
-- (Body quoted with $fn$ because it contains the literal price '$$'.)
create function public.create_business(p jsonb) returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $fn$
declare
  v_uid uuid := auth.uid();
  v_name text := left(trim(coalesce(p ->> 'name', '')), 80);
  v_base text;
  v_rid text;
begin
  if v_uid is null then
    raise exception 'Create your business login first.';
  end if;
  if not exists (select 1 from profiles where id = v_uid and role = 'owner') then
    raise exception 'This is a diner account. Sign up for a business page with a different email.';
  end if;
  if exists (select 1 from profiles where id = v_uid and restaurant_id is not null) then
    raise exception 'This account already runs a business page.';
  end if;
  if v_name = '' then
    raise exception 'Add your business name.';
  end if;

  v_base := trim(both '-' from regexp_replace(lower(v_name), '[^a-z0-9]+', '-', 'g'));
  if v_base = '' then
    v_base := 'place';
  end if;
  v_rid := v_base || '-' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 6);

  insert into restaurants (id, name, cuisine, emoji, price, area, address, phone, website, distance, followers, image, blurb, is_seed)
  values (
    v_rid,
    v_name,
    coalesce(nullif(trim(p ->> 'cuisine'), ''), 'Restaurant'),
    coalesce(nullif(p ->> 'emoji', ''), '🍽️'),
    '$$',
    'New on Chomp',
    coalesce(nullif(trim(p ->> 'address'), ''), 'Salem, OR'),
    coalesce(trim(p ->> 'phone'), ''),
    coalesce(trim(p ->> 'website'), ''),
    '0.3 mi',
    0,
    coalesce(nullif(p ->> 'image', ''), 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=900&q=80&auto=format&fit=crop'),
    coalesce(trim(p ->> 'description'), ''),
    false
  );

  insert into hours (restaurant_id, day, open_min, close_min)
  select v_rid, (x ->> 'day')::smallint, (x ->> 'open_min')::integer, (x ->> 'close_min')::integer
  from jsonb_array_elements(coalesce(p -> 'hours', '[]'::jsonb)) as x;

  insert into dishes (id, restaurant_id, name, description, price_cents, image)
  select
    v_rid || '--' || t.ord,
    v_rid,
    trim(t.x ->> 'name'),
    coalesce(trim(t.x ->> 'description'), ''),
    greatest(0, coalesce((t.x ->> 'price_cents')::integer, 0)),
    nullif(t.x ->> 'image', '')
  from jsonb_array_elements(coalesce(p -> 'dishes', '[]'::jsonb)) with ordinality as t(x, ord)
  where coalesce(trim(t.x ->> 'name'), '') <> '';

  update profiles set restaurant_id = v_rid, name = v_name where id = v_uid;

  return jsonb_build_object('user', profile_json(v_uid), 'restaurant_id', v_rid);
end;
$fn$;

-- Deletes the signed-in account with its passes and ratings. An owner's business page goes
-- with it. (Apple requires in-app account deletion for apps with sign-up.)
create function public.delete_my_account() returns void
language plpgsql security definer set search_path = public, pg_temp as $$
declare
  v_uid uuid := auth.uid();
  v_restaurant text;
begin
  if v_uid is null then
    raise exception 'Sign in first.';
  end if;
  select restaurant_id into v_restaurant from profiles where id = v_uid and role = 'owner';
  if v_restaurant is not null then
    delete from restaurants where id = v_restaurant;
  end if;
  delete from auth.users where id = v_uid;
end;
$$;

-- ---------------------------------------------------------------------------------------
-- App functions: QR passes, verified purchases and ratings (signed-in accounts only)
-- ---------------------------------------------------------------------------------------

-- Saves a QR pass for a planned visit. Reuses an existing active pass for the same dish.
create function public.create_pass(p_restaurant text, p_dish text) returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
declare
  v_user uuid := auth.uid();
  v_id uuid;
  v_hex text;
begin
  if not exists (select 1 from profiles where id = v_user and role = 'diner') then
    raise exception 'Sign in as a diner to save a pass.';
  end if;
  if not exists (select 1 from dishes where id = p_dish and restaurant_id = p_restaurant) then
    raise exception 'That dish isn''t on this menu any more.';
  end if;

  select id into v_id from passes
  where user_id = v_user and restaurant_id = p_restaurant and dish_id = p_dish and status = 'active'
  limit 1;
  if v_id is not null then
    return jsonb_build_object('id', v_id, 'created', false);
  end if;

  v_id := gen_random_uuid();
  v_hex := upper(replace(v_id::text, '-', ''));
  insert into passes (id, code, user_id, restaurant_id, dish_id)
  values (v_id, 'CH-' || substr(v_hex, 1, 4) || '-' || substr(v_hex, 5, 4), v_user, p_restaurant, p_dish);
  return jsonb_build_object('id', v_id, 'created', true);
end;
$$;

-- The signed-in diner's passes.
create function public.list_passes() returns jsonb
language sql stable security definer set search_path = public, pg_temp as $$
  select coalesce(
    jsonb_agg(
      pass_json(p.id)
      order by case p.status when 'active' then 0 when 'verified' then 1 else 2 end, p.created_at desc
    ),
    '[]'::jsonb
  )
  from passes p
  where p.user_id = auth.uid()
$$;

create function public.get_pass(p_id text) returns jsonb
language plpgsql stable security definer set search_path = public, pg_temp as $$
begin
  return pass_for_caller(p_id::uuid);
exception
  when invalid_text_representation then
    return null;
end;
$$;

-- Looks up a pass by the code printed under its QR ("CH-1A2B-3C4D"); dashes, spaces, case and
-- the "CH" prefix are optional.
create function public.find_pass(p_code text) returns jsonb
language plpgsql stable security definer set search_path = public, pg_temp as $$
declare
  v_norm text := upper(regexp_replace(coalesce(p_code, ''), '[^A-Za-z0-9]', '', 'g'));
  v_id uuid;
begin
  if v_norm = '' then
    return null;
  end if;
  if left(v_norm, 2) <> 'CH' then
    v_norm := 'CH' || v_norm;
  end if;
  select id into v_id from passes where replace(code, '-', '') = v_norm limit 1;
  if v_id is null then
    return null;
  end if;
  return pass_for_caller(v_id);
end;
$$;

-- The restaurant's side of a scan. Only the owner of the pass's restaurant can verify it.
create function public.verify_purchase(p_pass text, p_dishes text[]) returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
declare
  v_mine text := my_restaurant();
  v_id uuid;
  v_restaurant text;
  v_place text;
begin
  if v_mine is null then
    raise exception 'Sign in to your business to verify passes.';
  end if;
  begin
    v_id := p_pass::uuid;
  exception
    when invalid_text_representation then
      raise exception 'Pass not found.';
  end;
  select restaurant_id into v_restaurant from passes where id = v_id;
  if not found then
    raise exception 'Pass not found.';
  end if;
  if v_restaurant <> v_mine then
    select name into v_place from restaurants where id = v_restaurant;
    raise exception 'This pass is for %.', v_place;
  end if;
  return record_purchase(v_id, p_dishes);
end;
$$;

-- A verified order, for its diner (to rate it) or the restaurant's owner.
create function public.get_order(p_order text) returns jsonb
language sql stable security definer set search_path = public, pg_temp as $$
  select jsonb_build_object(
    'id', o.id,
    'pass_id', o.pass_id,
    'user_id', o.user_id,
    'restaurant_id', o.restaurant_id,
    'restaurant_name', r.name,
    'restaurant_emoji', r.emoji,
    'verified_at', o.verified_at,
    'items', coalesce(
      (select jsonb_agg(
          jsonb_build_object(
            'dish_id', d.id, 'name', d.name, 'description', d.description, 'price_cents', d.price_cents,
            'image', d.image, 'rating', rv.rating, 'comment', rv.comment
          )
          order by d.name
        )
       from order_items oi
       join dishes d on d.id = oi.dish_id
       left join reviews rv on rv.order_id = oi.order_id and rv.dish_id = oi.dish_id
       where oi.order_id = o.id),
      '[]'::jsonb
    )
  )
  from orders o
  join restaurants r on r.id = o.restaurant_id
  where o.id::text = p_order
    and (o.user_id = auth.uid() or o.restaurant_id = my_restaurant())
$$;

-- Saves the signed-in diner's ratings for their verified order and marks its pass as reviewed.
-- p_reviews: [{ "dish_id": "...", "rating": 1-5, "comment": "..." }]
create function public.submit_reviews(p_order text, p_reviews jsonb) returns void
language plpgsql security definer set search_path = public, pg_temp as $$
declare
  v_user uuid := auth.uid();
  v_order orders;
begin
  select * into v_order from orders where id::text = p_order;
  if not found or v_order.user_id is distinct from v_user then
    raise exception 'Order not found.';
  end if;

  insert into reviews (user_id, dish_id, restaurant_id, order_id, rating, comment)
  select
    v_user,
    r.dish_id,
    v_order.restaurant_id,
    v_order.id,
    greatest(1, least(5, round(r.rating)))::smallint,
    nullif(left(trim(coalesce(r.comment, '')), 1000), '')
  from jsonb_to_recordset(coalesce(p_reviews, '[]'::jsonb)) as r(dish_id text, rating numeric, comment text)
  where r.rating is not null
    and exists (select 1 from order_items oi where oi.order_id = v_order.id and oi.dish_id = r.dish_id)
  on conflict (order_id, dish_id)
    do update set rating = excluded.rating, comment = excluded.comment, created_at = now();

  update passes set status = 'reviewed' where id = v_order.pass_id;
end;
$$;

-- The signed-in diner's ratings.
create function public.list_my_reviews() returns jsonb
language sql stable security definer set search_path = public, pg_temp as $$
  select coalesce(
    jsonb_agg(
      jsonb_build_object(
        'id', rv.id, 'rating', rv.rating, 'comment', rv.comment, 'created_at', rv.created_at,
        'dish_name', d.name, 'restaurant_id', r.id, 'restaurant_name', r.name
      )
      order by rv.created_at desc
    ),
    '[]'::jsonb
  )
  from reviews rv
  join dishes d on d.id = rv.dish_id
  join restaurants r on r.id = rv.restaurant_id
  where rv.user_id = auth.uid()
$$;

-- ---------------------------------------------------------------------------------------
-- App functions: business dashboard (the signed-in owner's restaurant only)
-- ---------------------------------------------------------------------------------------
create function public.business_dashboard() returns jsonb
language sql stable security definer set search_path = public, pg_temp as $$
  select jsonb_build_object(
    'restaurant', restaurant_summary(r.id),
    'stats', (
      select jsonb_build_object(
        'avg_rating', case
          when coalesce(sum(ds.rating_count), 0) = 0 then 0
          else sum(ds.avg_rating * ds.rating_count) / sum(ds.rating_count)
        end,
        'rating_count', coalesce(sum(ds.rating_count), 0)::integer,
        'dish_count', count(ds.id)::integer
      )
      from dish_stats ds
      where ds.restaurant_id = r.id
    ) || jsonb_build_object(
      'verified_visits', (select count(*) from orders o where o.restaurant_id = r.id)::integer,
      'waiting', (select count(*) from passes p where p.restaurant_id = r.id and p.status = 'active')::integer,
      'new_ratings', (select count(*) from reviews rv where rv.restaurant_id = r.id)::integer
    ),
    'waiting', coalesce(
      (select jsonb_agg(pass_json(p.id) order by p.created_at desc)
       from passes p where p.restaurant_id = r.id and p.status = 'active'),
      '[]'::jsonb
    ),
    'recent', coalesce(
      (select jsonb_agg(x.j order by x.created_at desc)
       from (
         select
           jsonb_build_object(
             'id', rv.id, 'rating', rv.rating, 'comment', rv.comment, 'created_at', rv.created_at,
             'dish_id', d.id, 'dish_name', d.name, 'user_name', u.name
           ) as j,
           rv.created_at
         from reviews rv
         join dishes d on d.id = rv.dish_id
         join profiles u on u.id = rv.user_id
         where rv.restaurant_id = r.id
         order by rv.created_at desc
         limit 10
       ) x),
      '[]'::jsonb
    ),
    'top_dishes', coalesce(
      (select jsonb_agg(x.j order by x.ord)
       from (
         select dish_rank_json(ds.id) as j,
                row_number() over (order by ds.avg_rating desc, ds.rating_count desc) as ord
         from dish_stats ds
         where ds.restaurant_id = r.id
         order by ord
         limit 3
       ) x),
      '[]'::jsonb
    )
  )
  from restaurants r
  where r.id = my_restaurant()
$$;

-- The owner's menu ranked by live dish rating, with each dish's rank across Salem.
create function public.business_menu() returns jsonb
language sql stable security definer set search_path = public, pg_temp as $$
  select coalesce(
    jsonb_agg(dish_rank_json(ds.id) order by ds.avg_rating desc, ds.rating_count desc),
    '[]'::jsonb
  )
  from dish_stats ds
  where ds.restaurant_id = my_restaurant()
$$;

-- ---------------------------------------------------------------------------------------
-- Who can call what. Everything starts private; only the app's functions are opened up.
-- ---------------------------------------------------------------------------------------
revoke execute on all functions in schema public from public, anon, authenticated;
alter default privileges for role postgres in schema public revoke execute on functions from public, anon, authenticated;

-- Browsing and search: guests too.
grant execute on function
  public.suggest_dishes(text, integer),
  public.search_restaurants(text),
  public.feed_restaurants(),
  public.dish_across_restaurants(text),
  public.restaurant_detail(text),
  public.dish_standing(text)
to anon, authenticated;

-- Everything tied to an account: signed-in accounts only. Each function checks the caller.
grant execute on function
  public.my_profile(),
  public.my_restaurant(),
  public.create_business(jsonb),
  public.delete_my_account(),
  public.create_pass(text, text),
  public.list_passes(),
  public.get_pass(text),
  public.find_pass(text),
  public.verify_purchase(text, text[]),
  public.get_order(text),
  public.submit_reviews(text, jsonb),
  public.list_my_reviews(),
  public.business_dashboard(),
  public.business_menu()
to authenticated;
