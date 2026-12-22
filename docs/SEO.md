# Storefront SEO verification

Set **`NEXT_PUBLIC_SITE_URL`** in Netlify to `https://www.giftscornerchennai.in` so canonical tags, `metadataBase`, sitemap, and `robots.txt` match Search Console. Production builds also default to that origin when the variable is unset (avoids `*.netlify.app` in canonicals).

## Google Search Console

Submit one sitemap:

```text
https://YOUR-DOMAIN/sitemap.xml
```

(`robots.txt` references the same URL.)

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

## Structured data

- **Home / all customer pages:** Organization + WebSite JSON-LD (`areaServed`: Chennai, Tamil Nadu).
- **Product page:** Product + BreadcrumbList.

Test after deploy:

- [Google Rich Results Test](https://search.google.com/test/rich-results) on home and one product URL.

## Planned collection categories

When you add categories such as `return-gifts-under-99`, `baby-shower-combos`, or `house-warming-combos`, they appear in the sitemap automatically. Optional SEO overrides live in [`src/lib/seo/collections.ts`](../src/lib/seo/collections.ts).

## Admin copy guidelines

See [ADMIN.md — Storefront SEO copy](ADMIN.md#storefront-seo-copy-categories--products).