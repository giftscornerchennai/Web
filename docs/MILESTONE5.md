# Milestone 5 — Customer storefront

## Routes

| Route | Purpose |
|-------|---------|
| `/` | Homepage (hero, categories, featured, recent, why us) |
| `/shop` | Published product listing, search, sort, pagination |
| `/category/[slug]` | Category-scoped listing |
| `/product/[slug]` | Product detail, gallery, tiers, MOQ, WhatsApp enquiry |
| `/categories` | Category grid |
| `/about`, `/contact` | Static pages |
| `/products`, `/catalog` | Redirects to `/shop` or `/product/[slug]` |

Admin host and `/admin/*` unchanged.

## Data layer

- **Server-only** `createClient()` from `@/lib/supabase/server` (publishable key + RLS).
- **`storefront.service.ts`** — listings, homepage sections, product detail with tiers.
- **Repositories** extended: category by slug, product IDs per category, storefront product queries, batch pricing tiers.

No service role on the storefront. Only `is_published` products and `is_active` categories (enforced in queries + RLS).

## SEO

- Per-page `metadata` / `generateMetadata` (title, description, Open Graph).
- Product JSON-LD (`Product` + `Offer` when a starting tier exists).
- Slug URLs: `/product/[slug]`, `/category/[slug]`.

## WhatsApp

- `lib/whatsapp.ts` — `917397424397`, URL-encoded messages with product name, URL, quantity, estimate.

## Verify locally

1. Homepage shows your real categories and published products.
2. Unpublished products absent from `/shop`.
3. Product page: images, tiers, MOQ message, estimate for valid quantity.
4. Search `?q=` on `/shop`.
5. Admin portal still works on `admin.localhost:3000`.

## Build

```bash
npm run lint
npm run build
```