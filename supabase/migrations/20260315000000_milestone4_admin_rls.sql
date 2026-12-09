-- Milestone 4: Admin write access via trusted app_metadata (not user_metadata).
-- Apply in Supabase SQL Editor AFTER Milestone 3 catalogue migration.
-- Does not weaken public read policies (m3_*). Does not allow anonymous writes.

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

-- Admin full access (authenticated users with app_metadata.role = admin)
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
create policy "m4_pricing_tiers_admin_all"
on public.pricing_tiers for all
to authenticated
using (public.is_app_admin())
with check (public.is_app_admin());