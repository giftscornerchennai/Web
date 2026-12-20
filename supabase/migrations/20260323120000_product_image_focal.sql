-- Product image focal point for object-position on storefront (0–100, default center).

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