-- Milestone 6: Homepage hero banners (admin-managed, ImageKit URLs in DB).
-- Apply in Supabase SQL Editor after M4 admin RLS (uses public.is_app_admin()).

create table if not exists public.hero_banners (
  id uuid not null default gen_random_uuid(),
  name text not null,
  title text not null,
  subtitle text,
  desktop_image_url text not null,
  mobile_image_url text,
  button_text text,
  destination_type text,
  destination_value text,
  display_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint hero_banners_pkey primary key (id),
  constraint hero_banners_name_not_empty check (char_length(trim(name)) > 0),
  constraint hero_banners_title_not_empty check (char_length(trim(title)) > 0),
  constraint hero_banners_desktop_url_not_empty check (char_length(trim(desktop_image_url)) > 0),
  constraint hero_banners_destination_type_check check (
    destination_type is null
    or destination_type in ('product', 'category', 'url', 'none')
  )
);

create index if not exists hero_banners_is_active_display_order_idx
  on public.hero_banners (is_active, display_order);

drop trigger if exists hero_banners_set_updated_at on public.hero_banners;
create trigger hero_banners_set_updated_at
before update on public.hero_banners
for each row execute function public.set_updated_at();

alter table public.hero_banners enable row level security;

-- Public: active banners only (homepage carousel)
drop policy if exists "m6_hero_banners_select_active" on public.hero_banners;
create policy "m6_hero_banners_select_active"
on public.hero_banners for select
to anon, authenticated
using (is_active = true);

-- Admin: full CRUD (requires is_app_admin() from M4)
drop policy if exists "m6_hero_banners_admin_all" on public.hero_banners;
create policy "m6_hero_banners_admin_all"
on public.hero_banners for all
to authenticated
using (public.is_app_admin())
with check (public.is_app_admin());