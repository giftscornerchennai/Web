-- Step 2 of 3 — Run after step 1 succeeds. Pure DDL (no PL/pgSQL blocks).
-- Fresh DB only: no legacy Phase 1 catalogue (products.category_id).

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

drop trigger if exists pricing_tiers_no_overlap_trg on public.pricing_tiers;
create trigger pricing_tiers_no_overlap_trg
before insert or update on public.pricing_tiers
for each row execute function public.pricing_tiers_no_overlap();
