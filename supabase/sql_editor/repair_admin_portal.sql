-- Repair admin portal access (run once in Supabase SQL Editor — Mumbai project).
-- Safe to re-run: uses DROP IF EXISTS + CREATE OR REPLACE.
-- Prerequisite: Milestone 3 catalogue tables must exist.

-- ---------------------------------------------------------------------------
-- 1) Admin helper (reads trusted JWT app_metadata.role, not user_metadata)
-- ---------------------------------------------------------------------------
create or replace function public.is_app_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(
    (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin',
    false
  );
$$;

revoke all on function public.is_app_admin() from public;
grant execute on function public.is_app_admin() to authenticated, anon;

-- ---------------------------------------------------------------------------
-- 2) Admin RLS on catalogue tables (Milestone 4)
-- ---------------------------------------------------------------------------
drop policy if exists "m4_categories_admin_all" on public.categories;
create policy "m4_categories_admin_all"
on public.categories for all
to authenticated
using (public.is_app_admin())
with check (public.is_app_admin());

drop policy if exists "m4_products_admin_all" on public.products;
create policy "m4_products_admin_all"
on public.products for all
to authenticated
using (public.is_app_admin())
with check (public.is_app_admin());

drop policy if exists "m4_product_categories_admin_all" on public.product_categories;
create policy "m4_product_categories_admin_all"
on public.product_categories for all
to authenticated
using (public.is_app_admin())
with check (public.is_app_admin());

drop policy if exists "m4_product_images_admin_all" on public.product_images;
create policy "m4_product_images_admin_all"
on public.product_images for all
to authenticated
using (public.is_app_admin())
with check (public.is_app_admin());

drop policy if exists "m4_pricing_tiers_admin_all" on public.pricing_tiers;
drop policy if exists "m4_pricing_tiers_all" on public.pricing_tiers;
create policy "m4_pricing_tiers_admin_all"
on public.pricing_tiers for all
to authenticated
using (public.is_app_admin())
with check (public.is_app_admin());

-- ---------------------------------------------------------------------------
-- 3) Hero banners admin (Milestone 6) — only if table exists
-- ---------------------------------------------------------------------------
do $$
begin
  if exists (
    select 1 from information_schema.tables
    where table_schema = 'public' and table_name = 'hero_banners'
  ) then
    execute 'drop policy if exists "m6_hero_banners_admin_all" on public.hero_banners';
    execute '
      create policy "m6_hero_banners_admin_all"
      on public.hero_banners for all
      to authenticated
      using (public.is_app_admin())
      with check (public.is_app_admin())';
  end if;
end $$;

-- ---------------------------------------------------------------------------
-- 4) Sanity check (read-only)
-- ---------------------------------------------------------------------------
select
  exists (
    select 1 from pg_proc p
    join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.proname = 'is_app_admin'
  ) as is_app_admin_function_ok;