-- Occasion + combo categories for header/footer nav (slug list matches src/config/shop-nav.ts).
-- Assign products in admin → Products → Edit → Categories.

insert into public.categories (name, slug, description, image_url, display_order, is_active)
select v.name, v.slug, null, null, v.ord, true
from (
  values
    ('Baby shower return gifts', 'baby-shower-return-gifts', 10),
    ('House warming return gifts', 'house-warming-return-gifts', 11),
    ('Wedding return gifts', 'wedding-return-gifts', 12),
    ('Puberty ceremony return gifts', 'puberty-ceremony-return-gifts', 13),
    ('Upanayanam return gifts', 'upanayanam-return-gifts', 14),
    ('Wedding anniversary return gifts', 'wedding-anniversary-return-gifts', 15),
    ('Corporate return gifts', 'corporate-return-gifts', 16),
    ('Birthday return gifts', 'birthday-return-gifts', 17),
    ('Return gifts under ₹99', 'return-gifts-under-99', 20),
    ('Return gifts under ₹199', 'return-gifts-under-199', 21),
    ('Return gifts ₹200 and above', 'return-gifts-200-and-above', 22)
) as v(name, slug, ord)
where not exists (
  select 1 from public.categories c where c.slug = v.slug
);