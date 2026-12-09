-- Read-only verification for Milestone 3 schema (run in SQL Editor after migration).
-- Fails with ERROR lines if expectations are not met; does not modify data.

do $m3_verify$
declare
  missing text[];
begin
  -- Tables
  if not exists (select 1 from information_schema.tables where table_schema = 'public' and table_name = 'categories') then
    raise exception 'MISSING: public.categories';
  end if;
  if not exists (select 1 from information_schema.tables where table_schema = 'public' and table_name = 'products') then
    raise exception 'MISSING: public.products';
  end if;
  if not exists (select 1 from information_schema.tables where table_schema = 'public' and table_name = 'product_categories') then
    raise exception 'MISSING: public.product_categories';
  end if;
  if not exists (select 1 from information_schema.tables where table_schema = 'public' and table_name = 'product_images') then
    raise exception 'MISSING: public.product_images';
  end if;
  if not exists (select 1 from information_schema.tables where table_schema = 'public' and table_name = 'pricing_tiers') then
    raise exception 'MISSING: public.pricing_tiers';
  end if;

  -- RLS enabled
  if not exists (
    select 1 from pg_class c
    join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'public' and c.relname = 'categories' and c.relrowsecurity
  ) then
    raise exception 'RLS not enabled on categories';
  end if;

  -- Key policies
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'products' and policyname = 'm3_products_select_published'
  ) then
    raise exception 'MISSING policy m3_products_select_published';
  end if;

  -- Partial unique primary image
  if not exists (
    select 1 from pg_indexes
    where schemaname = 'public' and indexname = 'product_images_one_primary_per_product'
  ) then
    raise exception 'MISSING index product_images_one_primary_per_product';
  end if;

  raise notice 'Milestone 3 static verification passed.';
end
$m3_verify$;
