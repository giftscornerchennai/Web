# Milestone 9.1 — Technical SEO and indexing optimisation

## Listing URLs

Shared helpers: [`src/lib/seo/listing-params.ts`](../src/lib/seo/listing-params.ts)

| URL pattern | `robots` | Canonical |
|-------------|----------|-----------|
| `/shop`, `/category/{slug}` | index, follow | Self (clean path) |
| `?page=2` (no search) | index, follow | Self (`…?page=2`) |
| `?page=1` | — | 301/302 to path without `page` |
| `?q=…` (search) | **noindex**, follow | Path without `q` / `sort` (keeps `page` if &gt; 1) |
| `?sort=price_*` | index, follow | Same path **without** `sort` (keeps `page`) |
| UTM / `gclid` / etc. | — | Omitted from canonical and sitemap; **preserved** on visitor URLs (including pagination redirects) for GA4/GTM |

Redirects: server [`src/lib/seo/listing-redirect.ts`](../src/lib/seo/listing-redirect.ts) (out-of-range; re-attaches attribution via `appendPreservedUrlParams`) and middleware [`src/lib/seo/listing-middleware.ts`](../src/lib/seo/listing-middleware.ts) (`page=1`, invalid/decimals only — does not strip tracking).

Invalid `/category/{slug}` or `/product/{slug}` (inactive, unpublished, or unknown) returns **HTTP 404** via edge slug guard [`src/lib/seo/catalogue-slug-guard-edge.ts`](../src/lib/seo/catalogue-slug-guard-edge.ts) plus `notFound()` in App Router pages. Valid categories with zero products remain **200**.

## Sitemap

- Generated at **request time** (`force-dynamic`); Supabase errors return **500** (no silent partial sitemap).
- Static: `/`, `/shop`, `/categories`, `/about`, `/contact`
- Dynamic: active categories, published products only
- Product fetch paginated in batches of 500 (no 1000-row cap)
- Excludes admin, cart, checkout, search, sort, and paginated list URLs by design (products/categories remain discoverable)

## Post-deploy checks

See [SEO.md](./SEO.md). Spot-check canonical and `robots` on:

- `/shop?page=2`
- `/shop?q=test`
- `/shop?sort=price_asc`
- `/category/stainless-steel?page=2`