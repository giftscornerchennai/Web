-- Add Flask category (slug: flask). Assign products via admin → product edit → categories.
insert into public.categories (name, slug, description, image_url, display_order, is_active)
select
  'Flask',
  'flask',
  null,
  null,
  coalesce((select max(c.display_order) from public.categories c), 0) + 1,
  true
where not exists (
  select 1 from public.categories where slug = 'flask'
);