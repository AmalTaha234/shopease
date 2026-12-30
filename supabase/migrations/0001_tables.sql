-- ShopEase V2, migration 0001: tables and integrity rules.
-- No Row Level Security and no functions yet: they come in migration 0003.
-- Money is stored in cents (whole numbers), so totals never have rounding errors.

-- 1. People and roles -------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text check (char_length(full_name) between 2 and 80),
  address text check (char_length(address) <= 160),
  city text check (char_length(city) <= 60),
  role text not null default 'customer' check (role in ('customer', 'staff', 'admin')),
  created_at timestamptz not null default now()
);

-- 2. Catalogue ---------------------------------------------------------------
create table public.categories (
  id bigint generated always as identity primary key,
  name text not null unique,
  slug text not null unique
);

create table public.products (
  id bigint generated always as identity primary key,
  category_id bigint not null references public.categories (id),
  name text not null check (char_length(name) between 2 and 80),
  slug text not null unique,
  description text not null default '',
  image_url text not null,
  price_cents integer not null check (price_cents > 0),
  is_active boolean not null default true,
  is_featured boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index products_category_idx on public.products (category_id);

-- Stock lives in its own table: staff may change it, but not prices or products.
create table public.product_stock (
  product_id bigint primary key references public.products (id) on delete cascade,
  quantity integer not null default 0 check (quantity >= 0),
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users (id)
);

-- One row of shop rules, so prices and shipping are never hard-coded in the app.
create table public.shop_settings (
  id boolean primary key default true check (id),
  shipping_cents integer not null check (shipping_cents >= 0),
  free_shipping_from_cents integer not null check (free_shipping_from_cents >= 0),
  max_quantity_per_item integer not null default 10 check (max_quantity_per_item between 1 and 99),
  max_lines_per_order integer not null default 20 check (max_lines_per_order between 1 and 100)
);
insert into public.shop_settings (shipping_cents, free_shipping_from_cents) values (499, 7500);

-- 3. Orders ------------------------------------------------------------------
create table public.orders (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique,
  user_id uuid references auth.users (id) on delete set null,   -- empty for a guest order
  request_id uuid not null unique,                              -- the same checkout never creates two orders
  access_token uuid not null default gen_random_uuid(),         -- lets a guest open their own confirmation
  customer_name text not null check (char_length(customer_name) between 2 and 80),
  email text not null check (email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  address text not null check (char_length(address) between 5 and 160),
  city text not null check (char_length(city) between 2 and 60),
  status text not null default 'placed'
    check (status in ('placed', 'packed', 'shipped', 'delivered', 'cancelled')),
  subtotal_cents integer not null check (subtotal_cents > 0),
  shipping_cents integer not null check (shipping_cents >= 0),
  total_cents integer not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (total_cents = subtotal_cents + shipping_cents)
);
create index orders_user_created_idx on public.orders (user_id, created_at desc);

-- The name and price are copied at order time, so a later price change never alters an old order.
create table public.order_items (
  order_id uuid not null references public.orders (id) on delete cascade,
  product_id bigint not null references public.products (id),
  product_name text not null,
  unit_price_cents integer not null check (unit_price_cents > 0),
  quantity integer not null check (quantity between 1 and 99),
  primary key (order_id, product_id)
);
