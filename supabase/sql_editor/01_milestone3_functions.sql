-- Step 1 of 3 — Run first in Supabase SQL Editor (Mumbai project).
-- Creates extension + trigger helper functions only.

create extension if not exists pgcrypto with schema extensions;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create or replace function public.pricing_tiers_no_overlap()
returns trigger
language plpgsql
set search_path = public
as $$
declare
  open_max constant integer := 999999999;
  new_lo integer := new.minimum_quantity;
  new_hi integer := coalesce(new.maximum_quantity, open_max);
  pt_lo integer;
  pt_hi integer;
begin
  if new.maximum_quantity is not null and new_hi < new_lo then
    raise exception 'Maximum quantity must be at least minimum quantity.';
  end if;
  for pt_lo, pt_hi in
    select pt.minimum_quantity, coalesce(pt.maximum_quantity, open_max)
    from public.pricing_tiers pt
    where pt.product_id = new.product_id
      and pt.id is distinct from new.id
  loop
    if new_lo <= pt_hi and pt_lo <= new_hi then
      raise exception
        'Pricing tier quantity range overlaps an existing tier for this product.';
    end if;
  end loop;
  return new;
end;
$$;
