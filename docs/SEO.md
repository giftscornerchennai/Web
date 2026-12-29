# Storefront SEO verification

Set **`NEXT_PUBLIC_SITE_URL`** in Netlify to `https://www.giftscornerchennai.in` so canonical tags, `metadataBase`, sitemap, and `robots.txt` match Search Console. Production builds also default to that origin when the variable is unset (avoids `*.netlify.app` in canonicals).

## Google Search Console

Submit one sitemap:

```text
https://YOUR-DOMAIN/sitemap.xml
```

(`robots.txt` references the same URL.)

## Favicon in Google search results

Google shows the **site icon** from your live domain (square gift-box mark on **white**, not black). Sources: [`public/brand/site-icon.png`](../public/brand/site-icon.png) (cropped from [`logo-source.pdf`](../public/brand/logo-source.pdf)), [`public/favicon.ico`](../public/favicon.ico), and `favicon-48.png`. To refresh after a new PDF: `node scripts/regenerate-favicon-from-pdf.mjs`.

After deploy on **`https://www.giftscornerchennai.in`**:

1. Open `https://www.giftscornerchennai.in/favicon.ico` and `/favicon-48.png` — both should show your brand icon, not Netlify.
2. View source on `/` — confirm `<link rel="icon" …>` URLs use your custom domain.
3. In Search Console, prefer the **www** property; remove or redirect old `*.netlify.app` URLs so Google stops showing the Netlify icon on those results.
4. Search results often show the **apex** host (`giftscornerchennai.in`). Icon `<link>` tags use **absolute** `https://www.giftscornerchennai.in/...` URLs so Google fetches the gift-box mark, not a cached Netlify default.
5. In Search Console, add **both** URL-prefix properties `https://giftscornerchennai.in/` and `https://www.giftscornerchennai.in/`, then **URL inspection** → **Request indexing** on each homepage. SERP icon updates often take **several days** after Google recrawls (their cache is separate from your browser tab).
6. Optional: Netlify → **Project configuration → General → Powered by Netlify badge → Off** (if your plan allows) so visitors do not see Netlify chrome; this does not replace favicon work but keeps branding consistent.

## Post-deploy spot-check (manual)

Open each URL → **View page source** (or DevTools) and confirm:

| URL | `<title>` | `meta name="description"` | `link rel="canonical"` (production only) |
|-----|-----------|---------------------------|------------------------------------------|
| `/` | `Giftscornerchennai \| Customised Return Gifts in Chennai` (absolute, no duplicate suffix) | Mentions Chennai, occasions, Tamil Nadu | `https://YOUR-DOMAIN/` |
| `/shop` | `All products — return gifts in Chennai \| Giftscornerchennai` | Regional + occasion browsing copy | `https://YOUR-DOMAIN/shop` |
| `/categories` | `Return gift categories \| …` | Categories + regional line | `https://YOUR-DOMAIN/categories` |
| `/category/{slug}` | From [`category-seo.ts`](../src/lib/seo/category-seo.ts) or CMS | CMS description or curated meta | `https://www.giftscornerchennai.in/category/{slug}` |
| `/product/{slug}` | Product name \| site | Short description or Chennai fallback | `https://YOUR-DOMAIN/product/{slug}` |

Homepage should also show a visible intro block below the hero (regional + occasion text).

## Listing URLs (pagination, search, sort)

Milestone 9.1 rules are documented in [MILESTONE9_1.md](./MILESTONE9_1.md). After deploy, confirm canonical and `robots` meta on paginated shop/category URLs and `noindex,follow` on `?q=` search URLs.

## Structured data

- **Home / all customer pages:** Organization + WebSite JSON-LD (`areaServed`: Chennai, Tamil Nadu).
- **Product page:** Product + BreadcrumbList.

Test after deploy:

- [Google Rich Results Test](https://search.google.com/test/rich-results) on home and one product URL.

## Planned collection categories

When you add categories such as `return-gifts-under-99`, `baby-shower-combos`, or `house-warming-combos`, they appear in the sitemap automatically. Optional SEO overrides live in [`src/lib/seo/collections.ts`](../src/lib/seo/collections.ts).

## Admin copy guidelines

See [ADMIN.md — Storefront SEO copy](ADMIN.md#storefront-seo-copy-categories--products).