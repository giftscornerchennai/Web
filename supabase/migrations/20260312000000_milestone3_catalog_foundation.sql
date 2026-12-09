-- Milestone 3: Giftscornerchennai catalog foundation (categories, products, junction, images, pricing tiers)
-- Fresh empty public schema only (no Phase 1 products.category_id / categories.sort_order).
-- No seed data. Same schema as supabase/sql_editor/01+02+03 (use split files if one-shot paste fails in SQL Editor).

create extension if not exists pgcrypto with schema extensions;

-- ---------------------------------------------------------------------------
-- Legacy guard (manual): on non-fresh DB, run before this migration:
-- select column_name from information_schema.columns
-- where table_schema = 'public' and table_name in ('products','categories')
--   and column_name in ('category_id','sort_order');
-- Abort if any row returned.

-- ---------------------------------------------------------------------------
-- Shared trigger: updated_at
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- Table: categories
-- ---------------------------------------------------------------------------
create table if not exists public.categories (
  id uuid not null default gen_random_uuid(),
  name text not null,
  slug text not null,
  description text,
  image_url text,
  display_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint categories_pkey primary key (id),
  constraint categories_slug_unique unique (slug),
  constraint categories_name_not_empty check (char_length(trim(name)) > 0),
  constraint categories_slug_not_empty check (char_length(trim(slug)) > 0)
);

create index if not exists categories_is_active_display_order_idx
  on public.categories (is_active, display_order);

drop trigger if exists categories_set_updated_at on public.categories;
create trigger categories_set_updated_at
before update on public.categories
for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Table: products
-- ---------------------------------------------------------------------------
create table if not exists public.products (
  id uuid not null default gen_random_uuid(),
  name text not null,
  slug text not null,
  sku text,
  short_description text,
  description text,
  material text,
  product_type text,
  dimensions text,
  weight numeric(12, 3),
  minimum_order_quantity integer not null default 1,
  allows_customisation boolean not null default false,
  customisation_details text,
  processing_days integer,
  availability_status text not null default 'available',
  is_published boolean not null default false,
  is_featured boolean not null default false,
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint products_pkey primary key (id),
  constraint products_slug_unique unique (slug),
  constraint products_sku_unique unique (sku),
  constraint products_name_not_empty check (char_length(trim(name)) > 0),
  constraint products_slug_not_empty check (char_length(trim(slug)) > 0),
  constraint products_moq_positive check (minimum_order_quantity >= 1),
  constraint products_processing_days_positive check (
    processing_days is null or processing_days >= 0
  ),
  constraint products_availability_status_check check (
    availability_status in ('available', 'made_to_order', 'unavailable')
  )
);

create index if not exists products_published_featured_order_idx
  on public.products (is_published, is_featured, display_order);

create index if not exists products_availability_status_idx
  on public.products (availability_status);

drop trigger if exists products_set_updated_at on public.products;
create trigger products_set_updated_at
before update on public.products
for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Table: product_categories (many-to-many)
-- ---------------------------------------------------------------------------
create table if not exists public.product_categories (
  id uuid not null default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  category_id uuid not null references public.categories (id) on delete cascade,
  created_at timestamptz not null default now(),
  constraint product_categories_pkey primary key (id),
  constraint product_categories_product_category_unique unique (product_id, category_id)
);

create index if not exists product_categories_category_id_idx
  on public.product_categories (category_id);

create index if not exists product_categories_product_id_idx
  on public.product_categories (product_id);

-- ---------------------------------------------------------------------------
-- Table: product_images
-- ---------------------------------------------------------------------------
create table if not exists public.product_images (
  id uuid not null default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  image_url text not null,
  alt_text text,
  is_primary boolean not null default false,
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  constraint product_images_pkey primary key (id),
  constraint product_images_url_not_empty check (char_length(trim(image_url)) > 0)
);

create index if not exists product_images_product_id_order_idx
  on public.product_images (product_id, display_order);

create unique index if not exists product_images_one_primary_per_product
  on public.product_images (product_id)
  where is_primary = true;

-- ---------------------------------------------------------------------------
-- Table: pricing_tiers
-- ---------------------------------------------------------------------------
create table if not exists public.pricing_tiers (
  id uuid not null default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  minimum_quantity integer not null,
  maximum_quantity integer,
  unit_price numeric(12, 2) not null,
  currency text not null default 'INR',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint pricing_tiers_pkey primary key (id),
  constraint pricing_tiers_min_qty_positive check (minimum_quantity > 0),
  constraint pricing_tiers_max_qty_valid check (
    maximum_quantity is null or maximum_quantity >= minimum_quantity
  ),
  constraint pricing_tiers_unit_price_positive check (unit_price > 0),
  constraint pricing_tiers_currency_len check (char_length(currency) = 3)
);

create index if not exists pricing_tiers_product_id_min_qty_idx
  on public.pricing_tiers (product_id, minimum_quantity);

drop trigger if exists pricing_tiers_set_updated_at on public.pricing_tiers;
create trigger pricing_tiers_set_updated_at
before update on public.pricing_tiers
for each row execute function public.set_updated_at();

create or replace function public.pricing_tiers_no_overlap()
returns trigger
language plpgsql
set search_path = public
as $$
declare
  open_max constant integer := 999999999;
  new_lo integer := new.minimum_quantity;
  new_hi integer := coalesce(new.maximum_quantity, open_max);
  pt_lo integer;
  pt_hi integer;
begin
  if new.maximum_quantity is not null and new_hi < new_lo then
    raise exception 'Maximum quantity must be at least minimum quantity.';
  end if;
  for pt_lo, pt_hi in
    select pt.minimum_quantity, coalesce(pt.maximum_quantity, open_max)
    from public.pricing_tiers pt
    where pt.product_id = new.product_id
      and pt.id is distinct from new.id
  loop
    if new_lo <= pt_hi and pt_lo <= new_hi then
      raise exception
        'Pricing tier quantity range overlaps an existing tier for this product.';
    end if;
  end loop;
  return new;
end;
$$;

drop trigger if exists pricing_tiers_no_overlap_trg on public.pricing_tiers;
create trigger pricing_tiers_no_overlap_trg
before insert or update on public.pricing_tiers
for each row execute function public.pricing_tiers_no_overlap();

-- ---------------------------------------------------------------------------
-- Row Level Security (read-only public access; no write policies in M3)
-- ---------------------------------------------------------------------------
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.product_categories enable row level security;
alter table public.product_images enable row level security;
alter table public.pricing_tiers enable row level security;

drop policy if exists "categories_select_active" on public.categories;
drop policy if exists "categories_insert_admin" on public.categories;
drop policy if exists "categories_update_admin" on public.categories;
drop policy if exists "categories_delete_admin" on public.categories;
drop policy if exists "products_select_active" on public.products;
drop policy if exists "products_insert_admin" on public.products;
drop policy if exists "products_update_admin" on public.products;
drop policy if exists "products_delete_admin" on public.products;

drop policy if exists "m3_categories_select_active" on public.categories;
create policy "m3_categories_select_active"
on public.categories for select
to anon, authenticated
using (is_active = true);

drop policy if exists "m3_products_select_published" on public.products;
create policy "m3_products_select_published"
on public.products for select
to anon, authenticated
using (is_published = true);

drop policy if exists "m3_product_categories_select_public" on public.product_categories;
create policy "m3_product_categories_select_public"
on public.product_categories for select
to anon, authenticated
using (
  exists (
    select 1
    from public.products p
    where p.id = product_id and p.is_published = true
  )
  and exists (
    select 1
    from public.categories c
    where c.id = category_id and c.is_active = true
  )
);

drop policy if exists "m3_product_images_select_public" on public.product_images;
create policy "m3_product_images_select_public"
on public.product_images for select
to anon, authenticated
using (
  exists (
    select 1
    from public.products p
    where p.id = product_id and p.is_published = true
  )
);

drop policy if exists "m3_pricing_tiers_select_public" on public.pricing_tiers;
create policy "m3_pricing_tiers_select_public"
on public.pricing_tiers for select
to anon, authenticated
using (
  exists (
    select 1
    from public.products p
    where p.id = product_id and p.is_published = true
  )
);

-- No INSERT/UPDATE/DELETE policies: default deny for all roles until admin auth milestone.
