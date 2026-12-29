import "server-only";

import { createPublicReadClient } from "@/lib/supabase/public-read";
import { listActiveCategories } from "@/repositories/category.repository";
import { listPublishedProductsForStorefront } from "@/repositories/product.repository";
import { absoluteUrl } from "@/lib/seo/site-url";

export type SitemapUrl = {
  url: string;
  lastModified?: Date;
  changeFrequency?: "weekly" | "monthly" | "yearly";
  priority?: number;
};

const STATIC_PATHS: SitemapUrl[] = [
  { url: absoluteUrl("/"), changeFrequency: "weekly", priority: 1 },
  { url: absoluteUrl("/shop"), changeFrequency: "weekly", priority: 0.9 },
  { url: absoluteUrl("/categories"), changeFrequency: "weekly", priority: 0.85 },
  { url: absoluteUrl("/about"), changeFrequency: "monthly", priority: 0.5 },
  { url: absoluteUrl("/contact"), changeFrequency: "monthly", priority: 0.5 },
];

const SITEMAP_BATCH_SIZE = 500;

async function fetchAllPublishedProducts(
  supabase: ReturnType<typeof createPublicReadClient>,
) {
  const products: Awaited<ReturnType<typeof listPublishedProductsForStorefront>> = [];
  let offset = 0;
  for (;;) {
    const batch = await listPublishedProductsForStorefront(supabase, {
      sort: "display_order",
      limit: SITEMAP_BATCH_SIZE,
      offset,
    });
    if (batch.length === 0) break;
    products.push(...batch);
    if (batch.length < SITEMAP_BATCH_SIZE) break;
    offset += SITEMAP_BATCH_SIZE;
  }
  return products;
}

export async function buildSitemapUrls(): Promise<SitemapUrl[]> {
  const entries: SitemapUrl[] = [...STATIC_PATHS];
  const seen = new Set(entries.map((e) => e.url));

  try {
    const supabase = createPublicReadClient();
    const [categories, products] = await Promise.all([
      listActiveCategories(supabase, { lenient: true }),
      fetchAllPublishedProducts(supabase),
    ]);

    for (const cat of categories) {
      const url = absoluteUrl(`/category/${cat.slug}`);
      if (seen.has(url)) continue;
      seen.add(url);
      entries.push({
        url,
        lastModified: new Date(cat.updated_at),
        changeFrequency: "weekly",
        priority: 0.8,
      });
    }

    for (const product of products) {
      const url = absoluteUrl(`/product/${product.slug}`);
      if (seen.has(url)) continue;
      seen.add(url);
      entries.push({
        url,
        lastModified: new Date(product.updated_at),
        changeFrequency: "weekly",
        priority: 0.7,
      });
    }
  } catch (error) {
    console.error("[SEO] Sitemap: database error; refusing partial sitemap.", error);
    throw error;
  }

  return entries;
}