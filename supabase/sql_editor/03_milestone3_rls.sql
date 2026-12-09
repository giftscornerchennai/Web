-- Step 3 of 3 — Run after step 2 succeeds.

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
