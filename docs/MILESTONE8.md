# Milestone 8 — SEO foundation & Google Search readiness

## 1. Pre-implementation audit (current state)

| Area | Finding |
|------|---------|
| **Stack** | Next.js **16.4.6**, App Router, Turbopack, TypeScript |
| **Central SEO** | `src/lib/seo/` — `site-url.ts`, `config.ts`, `metadata.ts`, `json-ld.ts` |
| **Env** | `NEXT_PUBLIC_SITE_URL` (production canonical); fallback `NEXT_PUBLIC_CUSTOMER_URL` |
| **Root metadata** | `metadataBase`, title template, default OG/Twitter in `src/app/layout.tsx` |
| **Homepage** | Absolute title + description; crawlable `HomeSeoIntro` (H1 + H2/H3); category/product sections |
| **Products** | `generateMetadata` from name/description/slug; breadcrumbs + Product JSON-LD; `/product/[slug]` |
| **Categories** | `generateMetadata`, H1, description, related category links, breadcrumbs + JSON-LD |
| **Sitemap** | Dynamic `src/app/sitemap.ts` → published products, active categories, static public pages |
| **robots.txt** | `src/app/robots.ts` — allow public, disallow admin/api/cart/checkout/catalog/login/auth |
| **DB SEO columns** | **None** — uses `name`, `slug`, `description` / `short_description` (no migration) |
| **Publication** | Sitemap and storefront use `is_published = true` and active categories only |
| **Images** | ImageKit via `next/image` (`ik.imagekit.io`); product/hero alts from admin titles or product names |
| **Structured data** | Organization + WebSite (customer layout); BreadcrumbList + Product on detail pages |
| **Pricing in schema** | Offer **without** fixed price (tier/MOQ model) |
| **Cart / checkout** | `noindex` on cart, checkout layout, and utility metadata |
| **Gaps addressed in this pass** | Omit localhost canonicals; dev/prod SITE_URL warnings; related products block; image alts; robots `/login` + `/auth/`; viewport `themeColor`; sitemap lenient DB reads |

## 2. Files

### Created (M8)
- `src/lib/seo/site-url.ts`
- `src/lib/seo/config.ts`
- `src/lib/seo/metadata.ts`
- `src/lib/seo/json-ld.ts`
- `src/components/seo/JsonLd.tsx`
- `src/components/seo/Breadcrumbs.tsx`
- `src/components/customer/HomeSeoIntro.tsx`
- `src/services/seo-sitemap.service.ts`
- `src/app/sitemap.ts`
- `src/app/robots.ts`
- `src/lib/supabase/public-read.ts` (cookieless reads for sitemap)
- `docs/MILESTONE8.md`

### Modified (M8 + polish)
- `src/app/layout.tsx` — `metadataBase`, viewport theme color `#8E5132`
- `src/app/(customer)/layout.tsx` — Organization + WebSite JSON-LD
- `src/app/(customer)/page.tsx` — homepage metadata + SEO sections
- `src/app/(customer)/product/[slug]/page.tsx` — metadata, JSON-LD, breadcrumbs, related products
- `src/app/(customer)/category/[slug]/page.tsx` — metadata, JSON-LD, breadcrumbs, internal links
- `src/app/(customer)/categories/page.tsx`, `shop`, `about`, `contact` — page metadata
- `src/app/(customer)/cart/page.tsx`, `checkout/layout.tsx` — `noindex`
- `src/components/customer/CategoryCard.tsx`, `ProductDetailClient.tsx`, `HeroCarousel.tsx` — alt text
- `src/components/ui/SectionHeading.tsx` — optional `id` for landmark headings
- `.env.example` — `NEXT_PUBLIC_SITE_URL` documented

### Database changes
**None.**

## 3. Environment variables

```bash
# Required for Supabase (existing)
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=

# Local dev (existing)
NEXT_PUBLIC_CUSTOMER_URL=http://localhost:3000

# Set when the production domain is live (canonical + sitemap absolute URLs)
NEXT_PUBLIC_SITE_URL=https://www.your-domain.com
```

- **Do not** hardcode an unpurchased domain in code.
- On **localhost**, canonical `<link rel="canonical">` tags are **omitted** so search engines are not misled.
- `metadataBase` and sitemap still use `NEXT_PUBLIC_CUSTOMER_URL` in dev.
- Console **info** (dev) / **warn** (prod) when `NEXT_PUBLIC_SITE_URL` is missing.

## 4. Metadata examples

| Page | Title | Description (pattern) |
|------|-------|------------------------|
| Home | `Giftscornerchennai \| Customised Return Gifts in Chennai` | Wedding, baby shower, birthday, pooja return gifts; personalised/bulk; Chennai |
| Product | `{Product name} \| Giftscornerchennai` | `short_description` → truncated `description` → fallback with MOQ enquiry |
| Category | `{Category name} return gifts \| Giftscornerchennai` | DB description or natural Chennai / event fallback |

Open Graph / Twitter: title, description, URL, and **product primary image** when available. No default OG image asset (no suitable file in `public/`); homepage uses text OG until a catalogue or brand image is chosen at deploy time.

## 5. URLs (local)

- Sitemap: `http://localhost:3000/sitemap.xml`
- robots: `http://localhost:3000/robots.txt`

Production: `{NEXT_PUBLIC_SITE_URL}/sitemap.xml` and `/robots.txt`.

## 6. Structured data (JSON-LD)

| Type | Where | Notes |
|------|-------|--------|
| **Organization** | Customer layout | Name, URL, Instagram `sameAs`, WhatsApp contact point — **no** street address |
| **WebSite** | Customer layout | Site name, URL, publisher |
| **BreadcrumbList** | Category & product pages | Absolute item URLs |
| **Product** | Product page | Name, description, images, SKU, brand; Offer with URL + availability only — **no** price, ratings, or reviews |
| **LocalBusiness** | **Not used** | No verified address/hours |

## 7. Sitemap contents

**Included:** `/`, `/shop`, `/categories`, `/about`, `/contact`, `/category/{slug}`, `/product/{slug}` (published + active only).

**Excluded:** admin, login, auth, cart, checkout, API, draft/unpublished products, inactive categories.

**lastModified:** `updated_at` on categories and products when DB is reachable; on DB error, static URLs only (logged).

## 8. robots.txt

- **Allow:** `/` (public storefront)
- **Disallow:** `/admin`, `/api/`, `/auth/`, `/login`, `/cart`, `/checkout`, `/catalog`
- **Sitemap:** absolute `/sitemap.xml`
- **Security:** RLS + admin middleware unchanged; robots is not access control.

## 9. Testing (run locally)

```bash
npm run lint
npm run build
npm run dev
# Then open:
# / (view source — title, meta description, JSON-LD)
# /product/<slug>
# /category/<slug>
# /sitemap.xml
# /robots.txt
```

**Verified in CI/agent environment:** `eslint`, `next build`, TypeScript clean.

**Manual when dev server is up:** confirm sitemap lists only published products; cart/checkout `noindex`; no canonical on localhost (view source).

## 10. Manual steps (after your approval — not done in M8)

1. Purchase domain and set `NEXT_PUBLIC_SITE_URL` on the host.
2. Re-check canonical tags and sitemap on staging/production URL.
3. Optional: add a real default OG image under `public/` and wire in `buildPageMetadata` for pages without a product image.
4. Submit sitemap in **Google Search Console** when live (explicitly out of scope for this milestone).
5. Run Lighthouse / Rich Results Test on a few product and category URLs.

## 11. Out of scope (per brief)

- Google Search Console submission
- Automatic production deployment
- Invented address, hours, ratings, reviews, or fixed prices in schema
- Optional admin SEO title/description DB fields (not required; generated metadata is sufficient)