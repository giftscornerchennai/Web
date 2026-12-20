# Database — Milestone 3 (Giftscornerchennai)

PostgreSQL on Supabase powers the product catalogue: categories, products, many-to-many links, images, and quantity-based pricing tiers. This milestone is **schema + RLS + application data layer only** — no admin UI, no seed data.

## Architecture summary

```mermaid
erDiagram
  categories ||--o{ product_categories : ""
  products ||--o{ product_categories : ""
  products ||--o{ product_images : ""
  products ||--o{ pricing_tiers : ""

  categories {
    uuid id PK
    text name
    text slug UK
  }
  products {
    uuid id PK
    text slug UK
    bool is_published
    text availability_status
  }
  product_categories {
    uuid product_id FK
    uuid category_id FK
  }
  product_images {
    uuid product_id FK
    bool is_primary
  }
  pricing_tiers {
    uuid product_id FK
    int minimum_quantity
    int maximum_quantity
    numeric unit_price
  }
```

Anonymous visitors (publishable key + RLS) may **read**:

- Active categories
- Published products
- Junction rows, images, and tiers **only** for published products (and active categories on the junction)

**No INSERT/UPDATE/DELETE** policies exist on these five tables in M3. All writes are denied until the **admin authentication** milestone adds `is_admin()` (or equivalent) write policies and/or server-side service-role tooling.

## Conflict with Phase 1 migration

The file `supabase/migrations/20250311000000_init_catalog.sql` defines an **older** catalog:

| Legacy (Phase 1) | Milestone 3 |
|------------------|-------------|
| `products.category_id` (single category) | `product_categories` junction |
| `categories.sort_order` | `categories.display_order` |
| `products.is_active`, `base_price` | `is_published`, `pricing_tiers` |
| RLS admin write policies on catalog | No write policies (stricter M3) |

**Do not apply both migrations on the same database.**

- **New / empty project:** apply **only** `supabase/migrations/20260312000000_milestone3_catalog_foundation.sql`.
- **If Phase 1 was already applied:** the M3 migration **raises an exception** on purpose. Plan a manual migration or fresh Supabase project — see Supabase support / a DBA path (not automated in this repo; no `DROP TABLE`).

`profiles` and admin RLS from Phase 1 are **out of scope** for M3; the auth milestone can add `profiles` separately.

## Tables

### `categories`

Return-gift groupings (Wedding, Birthday, Baby Shower, Pooja, Festivals, etc.).

| Column | Type | Notes |
|--------|------|--------|
| `id` | `uuid` | PK, `gen_random_uuid()` |
| `name` | `text` | Required, non-empty |
| `slug` | `text` | Unique, URL-safe |
| `description` | `text` | Optional |
| `image_url` | `text` | Optional hero/thumbnail |
| `display_order` | `int` | Default `0` |
| `is_active` | `boolean` | Default `true` |
| `created_at` / `updated_at` | `timestamptz` | `set_updated_at()` trigger |

### `products`

Core SKU / gift record. Unpublished rows are hidden from anonymous reads.

| Column | Type | Notes |
|--------|------|--------|
| `minimum_order_quantity` | `int` | Default `1`, MOQ |
| `allows_customisation` | `boolean` | Default `false` |
| `availability_status` | `text` | `available` \| `made_to_order` \| `unavailable` |
| `is_published` | `boolean` | Default `false` |
| `is_featured` | `boolean` | Default `false` |
| `weight` | `numeric(12,3)` | Optional; grams |
| `sku` | `text` | Unique when set |

### `product_categories`

Many-to-many. Unique `(product_id, category_id)`. `ON DELETE CASCADE` from both parents.

### `product_images`

Multiple images per product. **At most one** `is_primary = true` per product (partial unique index). `ON DELETE CASCADE` from `products`.

### `pricing_tiers`

Quantity breaks for unit price (INR default). Constraints:

- `minimum_quantity > 0`
- `maximum_quantity` null = open-ended top tier
- `unit_price > 0`
- Trigger blocks **overlapping** `[min, max]` ranges per product

Use `resolveUnitPriceForQuantity()` in `src/repositories/pricing.repository.ts` after loading tiers.

## Row Level Security (M3)

RLS is **enabled** on all five tables.

| Table | Policy | Roles | Rule |
|-------|--------|-------|------|
| `categories` | `m3_categories_select_active` | `anon`, `authenticated` | `is_active = true` |
| `products` | `m3_products_select_published` | `anon`, `authenticated` | `is_published = true` |
| `product_categories` | `m3_product_categories_select_public` | `anon`, `authenticated` | Published product **and** active category |
| `product_images` | `m3_product_images_select_public` | `anon`, `authenticated` | Parent product published |
| `pricing_tiers` | `m3_pricing_tiers_select_public` | `anon`, `authenticated` | Parent product published |

**Writes:** none — default deny for all roles.

### Future administrator permissions (auth milestone)

1. Reintroduce or keep a `profiles` (or `app_metadata`) **admin** flag and a `SECURITY DEFINER` `is_admin()` helper (same pattern as Phase 1).
2. Add **narrow** policies, e.g. `FOR ALL TO authenticated USING (is_admin()) WITH CHECK (is_admin())` on each catalog table, **or** perform admin CRUD only via **service role** in Server Actions (never expose service key to the browser).
3. Do **not** grant write access to all `authenticated` users.
4. Avoid RLS policies that subquery the same table without `SECURITY DEFINER` helpers (prevents infinite recursion).

## Apply migrations

### Option A — Supabase Dashboard (recommended if CLI not linked)

1. Open **SQL Editor**.
2. Paste the full contents of `supabase/migrations/20260312000000_milestone3_catalog_foundation.sql`.
3. Run once on an **empty** `public` catalog (no legacy `products.category_id`).
4. Confirm no error; skip `20250311000000_init_catalog.sql` on new projects.

### Option B — Supabase CLI

If the project is linked (`supabase/config.toml` + `supabase link`):

```bash
supabase db push
```

This repository does **not** ship `supabase/config.toml` by default; CLI may need `supabase init` locally (do not commit secrets).

**Do not** run destructive reset (`db reset`) against production without explicit approval.

## Verify the database (after migration)

Run `supabase/verify_milestone3.sql` in the SQL Editor (read-only checks). Expected: policy names exist, RLS on, constraint names present.

### Manual smoke tests (SQL Editor)

Use the publishable key from the app, or SQL as postgres:

1. **Anonymous cannot write:** `INSERT INTO products (name, slug) VALUES ('x','x');` should fail under RLS when using the anon role.
2. **Unpublished hidden:** Insert a row with service role / SQL as superuser with `is_published = false`; anon `SELECT` via API should return 0 rows.
3. **Duplicate junction:** Second insert with same `(product_id, category_id)` should fail unique constraint.
4. **Two primary images:** Second `is_primary = true` for same `product_id` should fail unique index.
5. **Overlapping tiers:** Two tiers with overlapping ranges for one product should fail trigger.

Live API verification: after migration, `getCatalogProducts()` from the app returns only published products (empty until you add real data via SQL/service role).

## TypeScript and repositories

| Purpose | Path |
|---------|------|
| DB row types | `src/types/database.ts` |
| Domain types | `src/types/catalog.ts` |
| Categories | `src/repositories/category.repository.ts` |
| Products | `src/repositories/product.repository.ts` |
| Images | `src/repositories/product-image.repository.ts` |
| Junction | `src/repositories/product-category.repository.ts` |
| Pricing | `src/repositories/pricing.repository.ts` |

Supabase clients remain in `src/lib/supabase/` — do not duplicate client creation.

## Packages

- `@supabase/supabase-js` **2.119.0**
- `@supabase/ssr` **0.12.7**

No Supabase CLI dependency in `package.json`; migrations are versioned SQL files only.
