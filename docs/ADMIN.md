# Admin panel (Milestone 4)

## Prerequisites

1. Milestone 3 catalogue tables applied in Mumbai Supabase.
2. Milestone 4 RLS migration applied (see below).
3. Supabase Auth **Email** provider enabled.
4. Local admin host: `http://admin.localhost:3000` (`NEXT_PUBLIC_ADMIN_URL`).

## Product MRP (manual)

After M3 catalogue tables exist, run in **Supabase SQL Editor**:

`supabase/migrations/20260320120000_product_mrp.sql`

Adds optional `products.mrp` (₹ per piece) for strikethrough + % off on All products listing cards. Reload API schema cache if needed.

## Product image focal point (manual)

After M3 catalogue tables exist, run in **Supabase SQL Editor**:

`supabase/migrations/20260323120000_product_image_focal.sql`

Then **Settings → API** → reload schema cache so PostgREST sees `focal_x` / `focal_y`. Without this, uploads still work but positioning is not persisted.

## Milestone 4 RLS (manual)

Run in **Supabase SQL Editor**:

`supabase/migrations/20260315000000_milestone4_admin_rls.sql`

This adds `is_app_admin()` reading **trusted** `app_metadata.role = 'admin'` and grants **authenticated admins** full CRUD on catalogue tables. Public `m3_*` read policies are unchanged.

## Create the first admin user

**No self-registration.** Prefer the Supabase Dashboard:

1. **Authentication → Users → Add user** — email + password.
2. Open the user row (click email) → **App metadata** (not User metadata) → set JSON:

```json
{ "role": "admin" }
```

3. Save. User metadata must **not** be used for admin checks (users can edit it).

### Dashboard won’t let you edit users or JSON?

Common causes:

- **Organization role** — you need **Owner** or **Admin** on the Supabase org/project (not Viewer).
- **Wrong panel** — use **Authentication → Users**, not Table Editor.
- **Metadata field** — look for **App metadata** on the user detail view; some layouts hide it behind **View user** / the **⋯** menu.
- **SQL `UPDATE auth.users`** — usually **permission denied** in SQL Editor; do not use that path.

**CLI bootstrap (local only, uses secret key):**

1. In `.env.local`, add the **secret** key (server only):  
   `SUPABASE_SECRET_KEY=` or `SUPABASE_SERVICE_ROLE_KEY=`  
   (Dashboard → **Project Settings → API** — the **secret** / service role key, not the publishable key.)
2. Promote an existing user:

```bash
npm run admin:promote -- your@email.com
```

3. Or create a new confirmed admin (add `ADMIN_BOOTSTRAP_PASSWORD=...` to `.env.local`, min 8 chars):

```bash
node scripts/promote-admin.mjs --create your@email.com
```

4. Sign out in the browser (or private window), then sign in at `http://admin.localhost:3000/login`.

Never commit `.env.local` or run this script in CI with production keys checked into the repo.

## Sign in

1. `npm run dev`
2. Open `http://admin.localhost:3000/login`
3. Sign in with the admin user.

Non-admin users are signed out and see “unauthorized”.

## Troubleshooting (admin not working)

### 1. Supabase not reachable

```bash
node scripts/verify-supabase.mjs
```

or open `GET /api/supabase/health` on the customer site.

If DNS or Auth health fails:

- Supabase Dashboard → **Project Settings → General** — confirm the project is **not paused**.
- Copy the exact **Project URL** from **Settings → API** into `.env.local` as `NEXT_PUBLIC_SUPABASE_URL`.
- Restart `npm run dev`.

### 2. Login works but CRUD fails (RLS)

Run in **SQL Editor** (Mumbai project):

`supabase/sql_editor/repair_admin_portal.sql`

This recreates `is_app_admin()` and admin policies on catalogue tables (and hero banners if present).

### 3. “Unauthorized” after sign-in

Your Auth user needs **App metadata** (not User metadata):

```json
{ "role": "admin" }
```

Or locally: `npm run admin:promote -- your@email.com` (requires secret key in `.env.local`).

## Environment variables

| Variable | Where | Purpose |
|----------|--------|---------|
| `NEXT_PUBLIC_SUPABASE_URL` | `.env.local` | Project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | `.env.local` | Browser + server session client |
| `SUPABASE_SERVICE_ROLE_KEY` or `SUPABASE_SECRET_KEY` | `.env.local` | **Server only** — optional bootstrap; admin UI uses session + RLS |
| `NEXT_PUBLIC_ADMIN_URL` | `.env.local` | Admin host |
| `IMAGEKIT_PUBLIC_KEY` | `.env.local` | ImageKit (public) |
| `IMAGEKIT_PRIVATE_KEY` | `.env.local` | **Server only** — uploads |
| `IMAGEKIT_URL_ENDPOINT` | `.env.local` | CDN base URL |

Image uploads show a setup banner when ImageKit vars are missing; products/categories still work.

### Product images: download

On **Products → Edit**, each image card has **Download**. It saves the original file from ImageKit to your computer (filename like `{product-slug}-primary.jpg` or `{product-slug}-2.webp`). The request runs through an admin-only API (`GET /api/product-images/{id}/download` on the admin host) so the browser can save the file reliably; you must be signed in as admin.

## Schema notes

- **Tags:** not in M3 schema; use **Product type** (`product_type`) for grouping labels.
- **Publish:** `products.is_published`; categories use `is_active` for storefront visibility.
- **Pricing:** quantity tiers only (no `base_price` column). Storefront **sort by price** loads tier data for the full matching catalogue (images are batched only for the current page). Above **120** products, a notice is shown; a future `starting_price` column could speed this up.

## Security

- Admin role is read from JWT `app_metadata` in middleware and server actions.
- Never put `IMAGEKIT_PRIVATE_KEY` or Supabase secret keys in `NEXT_PUBLIC_*`.

## Header menus: Shop by occasion, Combos, and Categories

The storefront header has **three** dropdowns. Slugs and labels are defined in [`src/config/shop-nav.ts`](../src/config/shop-nav.ts).

| Menu | Purpose | Admin action |
|------|---------|----------------|
| **Shop by occasion** | Event-based shelves (wedding, baby shower, etc.) | Create category with **exact slug** below; assign products |
| **Combos** | Price-band shelves (under ₹99 / ₹199 / ₹200+) | Same — assign products you want on each shelf |
| **Categories** | Materials (steel, brass, bottles, …) | Existing material categories from admin |

**Occasion slugs:** `baby-shower-return-gifts`, `house-warming-return-gifts`, `wedding-return-gifts`, `puberty-ceremony-return-gifts`, `upanayanam-return-gifts`, `wedding-anniversary-return-gifts`, `corporate-return-gifts`, `birthday-return-gifts`.

**Combo slugs:** `return-gifts-under-99`, `return-gifts-under-199`, `return-gifts-200-and-above`.

Products can belong to **multiple** categories (e.g. a bottle in **Bottles** and **Wedding return gifts**).

Optional SQL seed (idempotent): [`supabase/migrations/20260325120000_occasion_combo_categories.sql`](../supabase/migrations/20260325120000_occasion_combo_categories.sql). Or create each row manually in **Categories → New** with matching slugs.

Until a category exists and has published products, `/category/{slug}` shows an empty list (expected).

### Grouped Categories screen (admin)

**Admin → Categories** lists three sections:

1. **Shop by occasion** — one row per header link (e.g. Baby shower return gifts). If status is **Not created**, click **Create** (or use **Create all missing menu categories** at the top).
2. **Combos** — price-band shelves (under ₹99, under ₹199, ₹200+).
3. **Materials** — everything else (Flask, Brass, …).

**Example: add a product under Baby shower return gifts**

1. Categories → **Create** on the Baby shower row (or bulk **Create all missing menu categories**).
2. **Products** → edit a product → under **Categories**, open **Shop by occasion** and tick **Baby shower return gifts** (you can also tick Materials).
3. Enable **Published** → Save.
4. Storefront: **Shop by occasion → Baby shower return gifts** or `/category/baby-shower-return-gifts`.

## Storefront SEO copy (categories & products)

Help Google and customers match **Chennai**, **Tamil Nadu / South Tamil Nadu**, and occasion searches (wedding, baby shower, house warming, budget under ₹99, combos).

### Categories

- Use clear **slugs** when creating collections. Occasion and combo slugs must match [`shop-nav.ts`](../src/config/shop-nav.ts); legacy examples include `baby-shower-combos`, `house-warming-combos`.
- Fill the **description** field with 2–3 sentences: occasion + customised/bulk MOQ + Chennai/Tamil Nadu delivery on enquiry.
- Live material categories (stainless steel, brass, bottles, etc.) have curated titles and intros in [`src/lib/seo/category-seo.ts`](../src/lib/seo/category-seo.ts) when the description field is **empty**. Filling **description** in admin overrides the visible intro and meta description for that category.
- Planned combo slugs use [`src/lib/seo/collections.ts`](../src/lib/seo/collections.ts).

**Example category description (baby shower combos):**

> Baby shower combo return gifts and hampers for guests in Chennai. Customised packaging and bulk MOQ tiers. We serve Tamil Nadu—including South Tamil Nadu—via WhatsApp enquiry and confirmed delivery options.

### Products

- **Short description** (used in meta tags when set): product name + occasion + one local line.
- **Long description**: materials, customisation, MOQ; mention wedding / baby shower / house warming only when relevant.

**Example product short description:**

> Engraved steel plate return gift for weddings and house warming events. Chennai-based; bulk MOQ pricing on WhatsApp. Delivery across Tamil Nadu.

### After publishing

See [`docs/SEO.md`](SEO.md) for post-deploy checks (titles, canonical URLs, Search Console).