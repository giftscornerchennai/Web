-- App feature columns: product MRP + image focal point. Safe to re-run (IF NOT EXISTS / drop+add constraints).
-- After this file succeeds, PostgREST schema cache is refreshed at the bottom.

-- ---------- MRP (products) ----------
alter table public.products
  add column if not exists mrp numeric(12, 2);

alter table public.products
  drop constraint if exists products_mrp_positive;

alter table public.products
  add constraint products_mrp_positive check (mrp is null or mrp > 0);

-- ---------- Image focal (product_images) ----------
alter table public.product_images
  add column if not exists focal_x smallint not null default 50,
  add column if not exists focal_y smallint not null default 50;

alter table public.product_images
  drop constraint if exists product_images_focal_x_range;

alter table public.product_images
  add constraint product_images_focal_x_range check (focal_x >= 0 and focal_x <= 100);

alter table public.product_images
  drop constraint if exists product_images_focal_y_range;

alter table public.product_images
  add constraint product_images_focal_y_range check (focal_y >= 0 and focal_y <= 100);

-- ---------- PostgREST schema cache ----------
notify pgrst, 'reload schema';