-- Optional list price (MRP) per piece for storefront discount display.

alter table public.products
  add column if not exists mrp numeric(12, 2);

alter table public.products
  drop constraint if exists products_mrp_positive;

alter table public.products
  add constraint products_mrp_positive check (mrp is null or mrp > 0);