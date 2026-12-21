import { cache } from "react";
import { unstable_cache } from "next/cache";
import { createPublicReadClient } from "@/lib/supabase/public-read";
import { productListCacheKey, storefrontTags } from "@/lib/storefront/cache-tags";
import {
  countPublishedProducts,
  listPublishedProductsForStorefront,
  getPublishedProductBySlug,
} from "@/repositories/product.repository";
import {
  getActiveCategoryBySlug,
  listActiveCategories,
  listActiveCategoriesByIds,
  listProductIdsForCategory,
} from "@/repositories/category.repository";
import {
  listImagesForProduct,
  listProductImagesForProductIds,
} from "@/repositories/product-image.repository";
import {
  listPricingTiersForProduct,
  listPricingTiersForProductIds,
} from "@/repositories/pricing.repository";
import { mapCategoryRow } from "@/services/mappers/category.mapper";
import { mapProductListItem, mapProductRow } from "@/services/mappers/product.mapper";
import { mapPricingTierRow } from "@/services/mappers/pricing.mapper";
import { startingUnitPriceFromTiers } from "@/lib/pricing-display";
import type { Category, Product, ProductListItem, StorefrontProductPage } from "@/types/catalog";
import type { PricingTierRow, ProductRow } from "@/types/database";
import { listCategoriesForProduct } from "@/repositories/product-category.repository";

export const STOREFRONT_PAGE_SIZE = 12;
export const HOMEPAGE_FEATURED_LIMIT = 8;
export const HOMEPAGE_RECENT_LIMIT = 8;

/** In-memory price sort above this count uses tier-only sort; only the current page is image-enriched. */
export const PRICE_SORT_MAX_PRODUCTS = 120;

const CATALOG_REVALIDATE_SECONDS = 300;
const LIST_REVALIDATE_SECONDS = 120;

export type StorefrontListParams = {
  page?: number;
  pageSize?: number;
  search?: string;
  categorySlug?: string;
  sort?: "newest" | "price_asc" | "price_desc";
};

function supabasePublic() {
  return createPublicReadClient();
}

function startingPriceFromTierRows(productId: string, tiers: PricingTierRow[]): number | null {
  const productTiers = tiers.filter((t) => t.product_id === productId);
  const start = startingUnitPriceFromTiers(productTiers);
  return start?.price ?? null;
}

async function enrichProductListItems(
  rows: Awaited<ReturnType<typeof listPublishedProductsForStorefront>>,
): Promise<ProductListItem[]> {
  if (rows.length === 0) return [];
  const productIds = rows.map((r) => r.id);
  const supabase = supabasePublic();
  const [tiers, imagesByProduct] = await Promise.all([
    listPricingTiersForProductIds(supabase, productIds),
    listProductImagesForProductIds(supabase, productIds),
  ]);

  const tiersByProduct = new Map<string, PricingTierRow[]>();
  for (const tier of tiers) {
    const list = tiersByProduct.get(tier.product_id) ?? [];
    list.push(tier);
    tiersByProduct.set(tier.product_id, list);
  }

  return rows.map((row) => {
    const images = imagesByProduct.get(row.id) ?? [];
    const primary = images.find((img) => img.is_primary) ?? images[0];
    const productTiers = tiersByProduct.get(row.id) ?? [];
    const start = startingUnitPriceFromTiers(productTiers);
    const cardImages = images.map((img) => ({
      imageUrl: img.image_url,
      focalX: img.focal_x ?? 50,
      focalY: img.focal_y ?? 50,
      altText: img.alt_text,
    }));
    return mapProductListItem(row, {
      primaryImageUrl: primary?.image_url,
      imageFocalX: primary?.focal_x ?? 50,
      imageFocalY: primary?.focal_y ?? 50,
      cardImages,
      startingUnitPrice: start?.price ?? null,
      currency: start?.currency ?? "INR",
    });
  });
}

function sortRowsByStartingPrice(
  rows: ProductRow[],
  tiers: PricingTierRow[],
  direction: "asc" | "desc",
): ProductRow[] {
  return [...rows].sort((a, b) => {
    const ap = startingPriceFromTierRows(a.id, tiers) ?? Number.POSITIVE_INFINITY;
    const bp = startingPriceFromTierRows(b.id, tiers) ?? Number.POSITIVE_INFINITY;
    return direction === "asc" ? ap - bp : bp - ap;
  });
}

async function storefrontSafe<T>(label: string, fn: () => Promise<T>, fallback: T): Promise<T> {
  try {
    return await fn();
  } catch {
    console.warn(`[storefront] ${label} unavailable`);
    return fallback;
  }
}

async function readStorefrontCategoriesSafe(): Promise<Category[]> {
  const supabase = supabasePublic();
  const rows = await listActiveCategories(supabase, { lenient: true });
  return rows.map(mapCategoryRow);
}

async function readStorefrontCategoryBySlug(slug: string): Promise<Category | null> {
  const supabase = supabasePublic();
  const row = await getActiveCategoryBySlug(supabase, slug);
  return row ? mapCategoryRow(row) : null;
}

async function readStorefrontProductList(
  params: StorefrontListParams = {},
): Promise<StorefrontProductPage> {
  const page = Math.max(1, params.page ?? 1);
  const pageSize = params.pageSize ?? STOREFRONT_PAGE_SIZE;
  const supabase = supabasePublic();

  let productIds: string[] | undefined;
  if (params.categorySlug) {
    const category = await getActiveCategoryBySlug(supabase, params.categorySlug);
    if (!category) {
      return { items: [], total: 0, page, pageSize, totalPages: 0 };
    }
    productIds = await listProductIdsForCategory(supabase, category.id);
  }

  const listOptions = {
    search: params.search,
    productIds,
    sort: params.sort === "newest" ? ("newest" as const) : undefined,
  };

  const total = await countPublishedProducts(supabase, listOptions);

  if (params.sort === "price_asc" || params.sort === "price_desc") {
    const allRows = await listPublishedProductsForStorefront(supabase, {
      ...listOptions,
      sort: "newest",
    });

    const direction = params.sort === "price_asc" ? "asc" : "desc";
    const allIds = allRows.map((r) => r.id);
    const tiers = await listPricingTiersForProductIds(supabase, allIds);
    const sortedRows = sortRowsByStartingPrice(allRows, tiers, direction);
    const offset = (page - 1) * pageSize;
    const pageRows = sortedRows.slice(offset, offset + pageSize);
    const items = await enrichProductListItems(pageRows);

    return {
      items,
      total,
      page,
      pageSize,
      totalPages: Math.max(1, Math.ceil(total / pageSize)),
      priceSortCapped: total > PRICE_SORT_MAX_PRODUCTS,
    };
  }

  const offset = (page - 1) * pageSize;
  const rows = await listPublishedProductsForStorefront(supabase, {
    ...listOptions,
    sort: params.sort === "newest" ? "newest" : "display_order",
    limit: pageSize,
    offset,
  });
  const items = await enrichProductListItems(rows);

  return {
    items,
    total,
    page,
    pageSize,
    totalPages: total === 0 ? 0 : Math.ceil(total / pageSize),
  };
}

async function readStorefrontProductDetail(slug: string): Promise<Product | null> {
  const supabase = supabasePublic();
  const row = await getPublishedProductBySlug(supabase, slug);
  if (!row) return null;

  const [images, tiers] = await Promise.all([
    listImagesForProduct(supabase, row.id),
    listPricingTiersForProduct(supabase, row.id),
  ]);

  const product = mapProductRow(row, images);
  product.pricingTiers = tiers.map(mapPricingTierRow);
  return product;
}

async function readStorefrontProductCategories(
  productId: string,
): Promise<Pick<Category, "name" | "slug">[]> {
  const supabase = supabasePublic();
  const links = await listCategoriesForProduct(supabase, productId);
  if (links.length === 0) return [];
  const ids = links.map((l) => l.category_id);
  const rows = await listActiveCategoriesByIds(supabase, ids);
  return rows.map((c) => mapCategoryRow(c));
}

async function readStorefrontRelatedProducts(
  excludeProductId: string,
  categorySlug: string | undefined,
  limit = 4,
): Promise<ProductListItem[]> {
  if (!categorySlug) return [];
  const supabase = supabasePublic();
  const category = await getActiveCategoryBySlug(supabase, categorySlug);
  if (!category) return [];

  const linkedIds = await listProductIdsForCategory(supabase, category.id);
  const candidateIds = linkedIds.filter((id) => id !== excludeProductId).slice(0, limit);
  if (candidateIds.length === 0) return [];

  const rows = await listPublishedProductsForStorefront(supabase, {
    productIds: candidateIds,
    sort: "display_order",
  });
  const order = new Map(candidateIds.map((id, i) => [id, i]));
  rows.sort((a, b) => (order.get(a.id) ?? 0) - (order.get(b.id) ?? 0));
  return enrichProductListItems(rows);
}

// --- Cross-request cache (unstable_cache) + per-request dedupe (React cache) ---

const getCategoriesCrossRequest = unstable_cache(
  readStorefrontCategoriesSafe,
  ["storefront-categories"],
  { revalidate: CATALOG_REVALIDATE_SECONDS, tags: [storefrontTags.categories] },
);

export const getStorefrontCategoriesSafe = cache(async (): Promise<Category[]> => {
  try {
    return await getCategoriesCrossRequest();
  } catch {
    return [];
  }
});

export const getStorefrontCategoryBySlug = cache((slug: string): Promise<Category | null> => {
  const run = unstable_cache(
    () => readStorefrontCategoryBySlug(slug),
    ["storefront-category", slug],
    {
      revalidate: CATALOG_REVALIDATE_SECONDS,
      tags: [storefrontTags.category(slug), storefrontTags.categories],
    },
  );
  return run();
});

function normalizeListParams(params: StorefrontListParams): StorefrontListParams {
  return {
    page: Math.max(1, params.page ?? 1),
    pageSize: params.pageSize ?? STOREFRONT_PAGE_SIZE,
    search: params.search?.trim() || undefined,
    categorySlug: params.categorySlug,
    sort: params.sort,
  };
}

const fetchStorefrontProductListByKey = cache(
  (key: string, params: StorefrontListParams): Promise<StorefrontProductPage> => {
    const run = unstable_cache(() => readStorefrontProductList(params), ["storefront-list", key], {
      revalidate: LIST_REVALIDATE_SECONDS,
      tags: [storefrontTags.productList(key), storefrontTags.allLists],
    });
    return run();
  },
);

export async function getStorefrontProductList(
  params: StorefrontListParams = {},
): Promise<StorefrontProductPage> {
  const normalized = normalizeListParams(params);
  const key = productListCacheKey({
    page: normalized.page!,
    pageSize: normalized.pageSize!,
    search: normalized.search,
    categorySlug: normalized.categorySlug,
    sort: normalized.sort,
  });
  return fetchStorefrontProductListByKey(key, normalized);
}

export const getStorefrontProductDetail = cache((slug: string): Promise<Product | null> => {
  const run = unstable_cache(() => readStorefrontProductDetail(slug), ["storefront-product", slug], {
    revalidate: CATALOG_REVALIDATE_SECONDS,
    tags: [storefrontTags.product(slug)],
  });
  return run();
});

export const getStorefrontProductCategories = cache(
  (productId: string): Promise<Pick<Category, "name" | "slug">[]> => {
    return readStorefrontProductCategories(productId);
  },
);

export const getStorefrontRelatedProducts = cache(
  (excludeProductId: string, categorySlug: string | undefined, limit = 4): Promise<ProductListItem[]> => {
    return readStorefrontRelatedProducts(excludeProductId, categorySlug, limit);
  },
);

// Uncached alias for sitemap/admin if needed
export async function getStorefrontCategories(): Promise<Category[]> {
  const supabase = supabasePublic();
  const rows = await listActiveCategories(supabase);
  return rows.map(mapCategoryRow);
}

async function readFeaturedProducts(limit: number): Promise<ProductListItem[]> {
  const supabase = supabasePublic();
  const rows = await listPublishedProductsForStorefront(supabase, {
    featuredOnly: true,
    limit,
    sort: "display_order",
  });
  return enrichProductListItems(rows);
}

async function readRecentProducts(limit: number): Promise<ProductListItem[]> {
  const supabase = supabasePublic();
  const rows = await listPublishedProductsForStorefront(supabase, {
    limit,
    sort: "newest",
  });
  return enrichProductListItems(rows);
}

const getFeaturedCrossRequest = unstable_cache(
  () => readFeaturedProducts(HOMEPAGE_FEATURED_LIMIT),
  ["storefront-featured"],
  { revalidate: LIST_REVALIDATE_SECONDS, tags: [storefrontTags.allLists] },
);

const getRecentCrossRequest = unstable_cache(
  () => readRecentProducts(HOMEPAGE_RECENT_LIMIT),
  ["storefront-recent"],
  { revalidate: LIST_REVALIDATE_SECONDS, tags: [storefrontTags.allLists] },
);

export async function getFeaturedProductsSafe(
  limit = HOMEPAGE_FEATURED_LIMIT,
): Promise<ProductListItem[]> {
  if (limit === HOMEPAGE_FEATURED_LIMIT) {
    return storefrontSafe("featured products", () => getFeaturedCrossRequest(), []);
  }
  return storefrontSafe("featured products", () => readFeaturedProducts(limit), []);
}

export async function getRecentProductsSafe(
  limit = HOMEPAGE_RECENT_LIMIT,
): Promise<ProductListItem[]> {
  if (limit === HOMEPAGE_RECENT_LIMIT) {
    return storefrontSafe("recent products", () => getRecentCrossRequest(), []);
  }
  return storefrontSafe("recent products", () => readRecentProducts(limit), []);
}

export async function getFeaturedProducts(limit = HOMEPAGE_FEATURED_LIMIT): Promise<ProductListItem[]> {
  return readFeaturedProducts(limit);
}

export async function getRecentProducts(limit = HOMEPAGE_RECENT_LIMIT): Promise<ProductListItem[]> {
  return readRecentProducts(limit);
}