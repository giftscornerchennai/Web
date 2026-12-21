# Storefront SEO verification

Set **`NEXT_PUBLIC_SITE_URL`** in Netlify to your canonical customer domain (e.g. `https://www.giftscornerchennai.in`) before relying on canonical tags and sitemap URLs.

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
| `/category/{slug}` | Category-specific (or planned collection title from `collections.ts`) | CMS description or fallback | `https://YOUR-DOMAIN/category/{slug}` |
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