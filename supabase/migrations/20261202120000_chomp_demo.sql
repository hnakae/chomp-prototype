-- Chomp demo (Design C): one shared database for the diner phone and the business phone.
--
-- Access model (demo-grade, fictional data):
--   * The app's public key can READ the public tables (needed for live updates) and CALL the
--     functions below. It cannot insert, update or delete rows directly.
--   * Every write goes through a SECURITY DEFINER function, so multi-step actions (verify a
--     purchase, submit ratings, create a business) happen in one transaction.
--   * `users` has no read policy at all: password hashes never leave the database.

create extension if not exists pgcrypto with schema extensions;

-- ---------------------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------------------
create table public.restaurants (
  id text primary key,
  name text not null,
  cuisine text not null,
  emoji text not null,
  price text not null default '$$',
  area text not null,
  address text not null,
  phone text not null default '',
  website text not null default '',
  distance text not null default '0.5 mi',
  followers integer not null default 0,
  image text not null,
  blurb text not null default '',
  -- false for places created through business sign-up (cleared by reset_demo).
  is_seed boolean not null default false,
  created_at timestamptz not null default now()
);

-- One row per open day; days without a row are closed. day: 0 = Sunday ... 6 = Saturday.
-- Minutes from midnight; close_min can exceed 1440 for places open past midnight.
create table public.hours (
  restaurant_id text not null references public.restaurants (id) on delete cascade,
  day smallint not null check (day between 0 and 6),
  open_min integer not null,
  close_min integer not null,
  primary key (restaurant_id, day)
);

create table public.dishes (
  id text primary key,
  restaurant_id text not null references public.restaurants (id) on delete cascade,
  name text not null,
  description text not null default '',
  price_cents integer not null default 0,
  image text,
  -- Starting ratings from the seed; reviews saved in the app are added on top (dish_stats).
  seed_rating_sum numeric not null default 0,
  seed_rating_count integer not null default 0,
  created_at timestamptz not null default now()
);
create index dishes_by_name on public.dishes (lower(name));
create index dishes_by_restaurant on public.dishes (restaurant_id);

-- Diners and business owners. An owner runs exactly one restaurant.
create table public.users (
  id text primary key,
  email text not null,
  password_hash text not null,
  name text not null,
  handle text not null default '',
  city text not null default 'Salem, OR',
  avatar text,
  role text not null check (role in ('diner', 'owner')),
  restaurant_id text references public.restaurants (id) on delete cascade,
  created_at timestamptz not null default now()
);
create unique index users_email_key on public.users (lower(email));

-- A QR pass a diner saves for a planned visit. The restaurant scans it to verify a purchase.
create table public.passes (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  user_id text not null references public.users (id) on delete cascade,
  restaurant_id text not null references public.restaurants (id) on delete cascade,
  dish_id text not null references public.dishes (id) on delete cascade,
  status text not null default 'active' check (status in ('active', 'verified', 'reviewed')),
  order_id uuid,
  created_at timestamptz not null default now()
);
create index passes_by_user on public.passes (user_id);
create index passes_by_restaurant on public.passes (restaurant_id, status);

-- A purchase the restaurant verified by scanning a pass.
create table public.orders (
  id uuid primary key default gen_random_uuid(),
  pass_id uuid not null references public.passes (id) on delete cascade,
  user_id text not null references public.users (id) on delete cascade,
  restaurant_id text not null references public.restaurants (id) on delete cascade,
  verified_at timestamptz not null default now()
);
create index orders_by_restaurant on public.orders (restaurant_id);

create table public.order_items (
  order_id uuid not null references public.orders (id) on delete cascade,
  dish_id text not null references public.dishes (id) on delete cascade,
  primary key (order_id, dish_id)
);

create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  user_id text not null references public.users (id) on delete cascade,
  dish_id text not null references public.dishes (id) on delete cascade,
  restaurant_id text not null references public.restaurants (id) on delete cascade,
  order_id uuid references public.orders (id) on delete cascade,
  rating smallint not null check (rating between 1 and 5),
  comment text,
  created_at timestamptz not null default now(),
  unique (order_id, dish_id)
);
create index reviews_by_dish on public.reviews (dish_id);
create index reviews_by_user on public.reviews (user_id);
create index reviews_by_restaurant on public.reviews (restaurant_id, created_at desc);

-- Live rating per dish: the seeded starting ratings plus every review saved in the app.
create view public.dish_stats with (security_invoker = true) as
select
  d.id,
  d.restaurant_id,
  d.name,
  d.description,
  d.price_cents,
  d.image,
  (d.seed_rating_count + count(rv.id))::integer as rating_count,
  case
    when d.seed_rating_count + count(rv.id) = 0 then 0::float8
    else ((d.seed_rating_sum + coalesce(sum(rv.rating), 0)) / (d.seed_rating_count + count(rv.id)))::float8
  end as avg_rating
from public.dishes d
left join public.reviews rv on rv.dish_id = d.id
group by d.id;

-- ---------------------------------------------------------------------------------------
-- Access: read-only public tables, private users table, writes only through functions.
-- ---------------------------------------------------------------------------------------
alter table public.restaurants enable row level security;
alter table public.hours enable row level security;
alter table public.dishes enable row level security;
alter table public.users enable row level security;
alter table public.passes enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.reviews enable row level security;

create policy "Anyone can read restaurants" on public.restaurants for select to anon, authenticated using (true);
create policy "Anyone can read hours" on public.hours for select to anon, authenticated using (true);
create policy "Anyone can read dishes" on public.dishes for select to anon, authenticated using (true);
create policy "Anyone can read passes" on public.passes for select to anon, authenticated using (true);
create policy "Anyone can read orders" on public.orders for select to anon, authenticated using (true);
create policy "Anyone can read order items" on public.order_items for select to anon, authenticated using (true);
create policy "Anyone can read reviews" on public.reviews for select to anon, authenticated using (true);
-- public.users: RLS on and no policy, so the public key can't read it at all.

revoke all on all tables in schema public from anon, authenticated;
grant usage on schema public to anon, authenticated;
grant select on
  public.restaurants, public.hours, public.dishes, public.passes, public.orders,
  public.order_items, public.reviews, public.dish_stats
to anon, authenticated;

-- Live updates for both phones.
alter publication supabase_realtime add table public.passes, public.reviews, public.restaurants, public.dishes;

-- ---------------------------------------------------------------------------------------
-- Internal helpers (run with the caller's rights; only useful inside the functions below)
-- ---------------------------------------------------------------------------------------

-- Escapes LIKE wildcards in user input.
create function public.like_pattern(q text) returns text
language sql immutable set search_path = public as $$
  select replace(replace(replace(coalesce(q, ''), '\', '\\'), '%', '\%'), '_', '\_')
$$;

create function public.hours_json(p_restaurant text) returns jsonb
language sql stable set search_path = public as $$
  select coalesce(
    jsonb_agg(
      jsonb_build_object('restaurant_id', h.restaurant_id, 'day', h.day, 'open_min', h.open_min, 'close_min', h.close_min)
      order by h.day
    ),
    '[]'::jsonb
  )
  from hours h
  where h.restaurant_id = p_restaurant
$$;

-- A restaurant row plus its best-rated dish and opening hours (feed + place search).
create function public.restaurant_summary(p_id text) returns jsonb
language sql stable set search_path = public as $$
  select (to_jsonb(r) - 'is_seed' - 'created_at')
    || jsonb_build_object('top_dish', t.name, 'top_rating', t.avg_rating, 'hours', hours_json(r.id), 'is_new', not r.is_seed)
  from restaurants r
  left join lateral (
    select ds.name, ds.avg_rating
    from dish_stats ds
    where ds.restaurant_id = r.id
    order by ds.avg_rating desc, ds.rating_count desc
    limit 1
  ) t on true
  where r.id = p_id
$$;

-- A dish with live rating, plus the given diner's own rating and whether they hold a pass.
create function public.dish_json(p_dish text, p_user text) returns jsonb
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

-- A dish with live rating plus its rank among every restaurant serving a dish of that name.
create function public.dish_rank_json(p_dish text) returns jsonb
language sql stable set search_path = public as $$
  select to_jsonb(ds) || jsonb_build_object(
    'rank', (
      select count(*) + 1 from dish_stats o
      where lower(o.name) = lower(ds.name)
        and (o.avg_rating > ds.avg_rating or (o.avg_rating = ds.avg_rating and o.rating_count > ds.rating_count))
    )::integer,
    'spots', (select count(*) from dish_stats o where lower(o.name) = lower(ds.name))::integer,
    'new_ratings', (select count(*) from reviews rv where rv.dish_id = ds.id)::integer
  )
  from dish_stats ds
  where ds.id = p_dish
$$;

create function public.user_json(p_id text) returns jsonb
language sql stable set search_path = public as $$
  select jsonb_build_object(
    'id', u.id, 'email', u.email, 'name', u.name, 'handle', u.handle, 'city', u.city,
    'avatar', u.avatar, 'role', u.role, 'restaurant_id', u.restaurant_id
  )
  from users u
  where u.id = p_id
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
  join users u on u.id = p.user_id
  left join orders o on o.id = p.order_id
  where p.id = p_id
$$;

-- ---------------------------------------------------------------------------------------
-- App functions: search & browse
-- ---------------------------------------------------------------------------------------

-- Autocomplete for dish search: distinct menu item names, prefix matches first.
-- An empty query returns the dishes served at the most places.
create function public.suggest_dishes(q text default '', lim integer default 8) returns jsonb
language sql stable security definer set search_path = public, pg_temp as $$
  with input as (select coalesce(trim(q), '') as term),
  matches as (
    select min(ds.name) as name, count(*)::integer as spots, max(ds.avg_rating) as best
    from dish_stats ds, input
    where input.term = '' or ds.name ilike '%' || like_pattern(input.term) || '%'
    group by lower(ds.name)
  ),
  ranked as (
    select m.*,
      case
        when input.term = '' then 0
        when m.name ilike like_pattern(input.term) || '%' then 0
        when m.name ilike '% ' || like_pattern(input.term) || '%' then 1
        else 2
      end as ord
    from matches m, input
    order by ord, spots desc, best desc
    limit lim
  )
  select coalesce(
    jsonb_agg(jsonb_build_object('name', name, 'spots', spots, 'best', best) order by ord, spots desc, best desc),
    '[]'::jsonb
  )
  from ranked
$$;

-- Every restaurant serving the dish, best rated first.
create function public.dish_across_restaurants(p_name text, p_user text default null) returns jsonb
language sql stable security definer set search_path = public, pg_temp as $$
  select coalesce(
    jsonb_agg(
      dish_json(ds.id, p_user) || jsonb_build_object(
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

-- Place search by restaurant name (cuisine and area also match, ranked lower).
create function public.search_restaurants(q text default '') returns jsonb
language sql stable security definer set search_path = public, pg_temp as $$
  with input as (select coalesce(trim(q), '') as term)
  select coalesce(
    jsonb_agg(
      restaurant_summary(r.id)
      order by
        case
          when input.term = '' then 0
          when r.name ilike like_pattern(input.term) || '%' then 0
          when r.name ilike '%' || like_pattern(input.term) || '%' then 1
          else 2
        end,
        r.name
    ),
    '[]'::jsonb
  )
  from restaurants r, input
  where input.term = ''
     or r.name ilike '%' || like_pattern(input.term) || '%'
     or r.cuisine ilike '%' || like_pattern(input.term) || '%'
     or r.area ilike '%' || like_pattern(input.term) || '%'
$$;

-- Home feed: places new to Chomp first, then nearest first.
create function public.feed_restaurants() returns jsonb
language sql stable security definer set search_path = public, pg_temp as $$
  select coalesce(
    jsonb_agg(
      restaurant_summary(r.id)
      order by r.is_seed, nullif(regexp_replace(r.distance, '[^0-9.]', '', 'g'), '')::numeric nulls last
    ),
    '[]'::jsonb
  )
  from restaurants r
$$;

create function public.restaurant_detail(p_id text, p_user text default null) returns jsonb
language sql stable security definer set search_path = public, pg_temp as $$
  select jsonb_build_object(
    'restaurant', to_jsonb(r) - 'is_seed' - 'created_at',
    'menu', coalesce(
      (select jsonb_agg(dish_json(ds.id, p_user) order by ds.avg_rating desc, ds.rating_count desc)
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

-- Returns the account (without its password hash) when the email + password match, else null.
create function public.sign_in(p_email text, p_password text, p_role text) returns jsonb
language sql stable security definer set search_path = public, extensions, pg_temp as $$
  select user_json(u.id)
  from users u
  where lower(u.email) = lower(trim(p_email))
    and u.role = p_role
    and u.password_hash = crypt(p_password, u.password_hash)
$$;

create function public.get_user(p_id text) returns jsonb
language sql stable security definer set search_path = public, pg_temp as $$
  select user_json(p_id)
$$;

-- Business sign-up: creates the restaurant, its hours and menu, and the owner's login.
-- (Body quoted with $fn$ because it contains the literal price '$$'.)
create function public.create_business(p jsonb) returns jsonb
language plpgsql security definer set search_path = public, extensions, pg_temp as $fn$
declare
  v_email text := lower(trim(coalesce(p ->> 'email', '')));
  v_name text := trim(coalesce(p ->> 'name', ''));
  v_base text;
  v_rid text;
  v_uid text;
begin
  if v_name = '' then
    raise exception 'Add your business name.';
  end if;
  if v_email = '' or position('@' in v_email) = 0 then
    raise exception 'Add a valid email for your login.';
  end if;
  if length(coalesce(p ->> 'password', '')) < 6 then
    raise exception 'Use a password with at least 6 characters.';
  end if;
  if exists (select 1 from users where lower(email) = v_email) then
    raise exception 'An account with that email already exists.';
  end if;

  v_base := trim(both '-' from regexp_replace(lower(v_name), '[^a-z0-9]+', '-', 'g'));
  if v_base = '' then
    v_base := 'place';
  end if;
  v_rid := v_base || '-' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 6);
  v_uid := 'owner-' || v_rid;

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

  insert into users (id, email, password_hash, name, handle, city, avatar, role, restaurant_id)
  values (v_uid, v_email, crypt(p ->> 'password', gen_salt('bf')), v_name, '', 'Salem, OR', null, 'owner', v_rid);

  return jsonb_build_object('user', user_json(v_uid), 'restaurant_id', v_rid);
end;
$fn$;

-- ---------------------------------------------------------------------------------------
-- App functions: QR passes, verified purchases and ratings
-- ---------------------------------------------------------------------------------------

-- Saves a QR pass for a planned visit. Reuses an existing active pass for the same dish.
create function public.create_pass(p_user text, p_restaurant text, p_dish text) returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
declare
  v_id uuid;
  v_hex text;
begin
  if not exists (select 1 from users where id = p_user and role = 'diner') then
    raise exception 'Sign in as a diner to save a pass.';
  end if;
  if not exists (select 1 from dishes where id = p_dish and restaurant_id = p_restaurant) then
    raise exception 'That dish isn''t on this menu any more.';
  end if;

  select id into v_id from passes
  where user_id = p_user and restaurant_id = p_restaurant and dish_id = p_dish and status = 'active'
  limit 1;
  if v_id is not null then
    return jsonb_build_object('id', v_id, 'created', false);
  end if;

  v_id := gen_random_uuid();
  v_hex := upper(replace(v_id::text, '-', ''));
  insert into passes (id, code, user_id, restaurant_id, dish_id)
  values (v_id, 'CH-' || substr(v_hex, 1, 4) || '-' || substr(v_hex, 5, 4), p_user, p_restaurant, p_dish);
  return jsonb_build_object('id', v_id, 'created', true);
end;
$$;

create function public.list_passes(p_user text) returns jsonb
language sql stable security definer set search_path = public, pg_temp as $$
  select coalesce(
    jsonb_agg(
      pass_json(p.id)
      order by case p.status when 'active' then 0 when 'verified' then 1 else 2 end, p.created_at desc
    ),
    '[]'::jsonb
  )
  from passes p
  where p.user_id = p_user
$$;

create function public.get_pass(p_id text) returns jsonb
language plpgsql stable security definer set search_path = public, pg_temp as $$
begin
  return pass_json(p_id::uuid);
exception
  when invalid_text_representation then
    return null;
end;
$$;

-- Looks up a pass by the code printed under its QR ("CH-1A2B-3C4D"); dashes, spaces,
-- case and the "CH" prefix are optional.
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
  return pass_json(v_id);
end;
$$;

-- The restaurant's side of a scan: record every menu item bought on this pass.
-- p_restaurant (the signed-in owner's restaurant) rejects passes for other places; it is null
-- for the diner's "Test scan" shortcut.
create function public.verify_purchase(p_pass text, p_dishes text[], p_restaurant text default null) returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
declare
  v_pass passes;
  v_order uuid;
  v_place text;
begin
  select * into v_pass from passes where id = p_pass::uuid for update;
  if not found then
    raise exception 'Pass not found.';
  end if;
  if p_restaurant is not null and v_pass.restaurant_id <> p_restaurant then
    select name into v_place from restaurants where id = v_pass.restaurant_id;
    raise exception 'This pass is for %.', v_place;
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
$$;

-- Saves the diner's ratings for a verified order and marks its pass as reviewed.
-- p_reviews: [{ "dish_id": "...", "rating": 1-5, "comment": "..." }]
create function public.submit_reviews(p_order text, p_user text, p_reviews jsonb) returns void
language plpgsql security definer set search_path = public, pg_temp as $$
declare
  v_order orders;
begin
  select * into v_order from orders where id::text = p_order;
  if not found then
    raise exception 'Order not found.';
  end if;
  if v_order.user_id <> p_user then
    raise exception 'This order belongs to a different account.';
  end if;

  insert into reviews (user_id, dish_id, restaurant_id, order_id, rating, comment)
  select
    p_user,
    r.dish_id,
    v_order.restaurant_id,
    v_order.id,
    greatest(1, least(5, round(r.rating)))::smallint,
    nullif(trim(coalesce(r.comment, '')), '')
  from jsonb_to_recordset(coalesce(p_reviews, '[]'::jsonb)) as r(dish_id text, rating numeric, comment text)
  where r.rating is not null
    and exists (select 1 from order_items oi where oi.order_id = v_order.id and oi.dish_id = r.dish_id)
  on conflict (order_id, dish_id)
    do update set rating = excluded.rating, comment = excluded.comment, created_at = now();

  update passes set status = 'reviewed' where id = v_order.pass_id;
end;
$$;

-- Live rating + rank for a dish (the "your ratings are live" summary).
create function public.dish_standing(p_dish text) returns jsonb
language sql stable security definer set search_path = public, pg_temp as $$
  select dish_rank_json(p_dish)
$$;

create function public.list_my_reviews(p_user text) returns jsonb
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
  where rv.user_id = p_user
$$;

-- ---------------------------------------------------------------------------------------
-- App functions: business dashboard
-- ---------------------------------------------------------------------------------------
create function public.business_dashboard(p_restaurant text) returns jsonb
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
         join users u on u.id = rv.user_id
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
  where r.id = p_restaurant
$$;

-- The owner's menu ranked by live dish rating, with each dish's rank across Salem.
create function public.business_menu(p_restaurant text) returns jsonb
language sql stable security definer set search_path = public, pg_temp as $$
  select coalesce(
    jsonb_agg(dish_rank_json(ds.id) order by ds.avg_rating desc, ds.rating_count desc),
    '[]'::jsonb
  )
  from dish_stats ds
  where ds.restaurant_id = p_restaurant
$$;

-- Clears everything the demo creates: passes, purchases, ratings and businesses made through
-- sign-up (with their owner logins). Seeded restaurants and accounts stay.
create function public.reset_demo() returns void
language plpgsql security definer set search_path = public, pg_temp as $$
begin
  delete from reviews where true;
  delete from order_items where true;
  delete from orders where true;
  delete from passes where true;
  delete from restaurants where not is_seed;
end;
$$;

grant execute on all functions in schema public to anon, authenticated;
