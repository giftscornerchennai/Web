import { createClient } from "@/lib/supabase/server";
import {
  countPublishedProducts,
  listPublishedProductsForStorefront,
} from "@/repositories/product.repository";
import {
  getActiveCategoryBySlug,
  listActiveCategories,
  listProductIdsForCategory,
} from "@/repositories/category.repository";
import { listImagesForProduct } from "@/repositories/product-image.repository";
import {
  listPricingTiersForProduct,
  listPricingTiersForProductIds,
} from "@/repositories/pricing.repository";
import { mapCategoryRow } from "@/services/mappers/category.mapper";
import { mapProductListItem, mapProductRow } from "@/services/mappers/product.mapper";
import { mapPricingTierRow } from "@/services/mappers/pricing.mapper";
import { startingUnitPriceFromTiers } from "@/lib/pricing-display";
import type { Category, Product, ProductListItem, StorefrontProductPage } from "@/types/catalog";
import type { PricingTierRow } from "@/types/database";
import { getPublishedProductBySlug } from "@/repositories/product.repository";
import { listCategoriesForProduct } from "@/repositories/product-category.repository";

export const STOREFRONT_PAGE_SIZE = 12;
export const HOMEPAGE_FEATURED_LIMIT = 8;
export const HOMEPAGE_RECENT_LIMIT = 8;

export type StorefrontListParams = {
  page?: number;
  pageSize?: number;
  search?: string;
  categorySlug?: string;
  sort?: "newest" | "price_asc" | "price_desc";
};

async function enrichProductListItems(
  productIds: string[],
  rows: Awaited<ReturnType<typeof listPublishedProductsForStorefront>>,
): Promise<ProductListItem[]> {
  const supabase = await createClient();
  const [tiers, ...imageSets] = await Promise.all([
    listPricingTiersForProductIds(supabase, productIds),
    ...rows.map((row) => listImagesForProduct(supabase, row.id)),
  ]);

  const tiersByProduct = new Map<string, PricingTierRow[]>();
  for (const tier of tiers) {
    const list = tiersByProduct.get(tier.product_id) ?? [];
    list.push(tier);
    tiersByProduct.set(tier.product_id, list);
  }

  return rows.map((row, index) => {
    const images = imageSets[index];
    const primary = images.find((img) => img.is_primary) ?? images[0];
    const productTiers = tiersByProduct.get(row.id) ?? [];
    const start = startingUnitPriceFromTiers(productTiers);
    return mapProductListItem(row, {
      primaryImageUrl: primary?.image_url,
      imageFocalX: primary?.focal_x ?? 50,
      imageFocalY: primary?.focal_y ?? 50,
      startingUnitPrice: start?.price ?? null,
      currency: start?.currency ?? "INR",
    });
  });
}

function sortByPrice(items: ProductListItem[], direction: "asc" | "desc"): ProductListItem[] {
  return [...items].sort((a, b) => {
    const ap = a.startingUnitPrice ?? Number.POSITIVE_INFINITY;
    const bp = b.startingUnitPrice ?? Number.POSITIVE_INFINITY;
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

export async function getStorefrontCategories(): Promise<Category[]> {
  const supabase = await createClient();
  const rows = await listActiveCategories(supabase);
  return rows.map(mapCategoryRow);
}

/** Footer and shell UI — never crash the layout when Supabase is unreachable. */
export async function getStorefrontCategoriesSafe(): Promise<Category[]> {
  try {
    const supabase = await createClient();
    const rows = await listActiveCategories(supabase, { lenient: true });
    return rows.map(mapCategoryRow);
  } catch {
    return [];
  }
}

export async function getStorefrontCategoryBySlug(slug: string): Promise<Category | null> {
  const supabase = await createClient();
  const row = await getActiveCategoryBySlug(supabase, slug);
  return row ? mapCategoryRow(row) : null;
}

export async function getStorefrontProductList(
  params: StorefrontListParams = {},
): Promise<StorefrontProductPage> {
  const page = Math.max(1, params.page ?? 1);
  const pageSize = params.pageSize ?? STOREFRONT_PAGE_SIZE;
  const supabase = await createClient();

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
    const allIds = allRows.map((r) => r.id);
    let items = await enrichProductListItems(allIds, allRows);
    items = sortByPrice(items, params.sort === "price_asc" ? "asc" : "desc");
    const offset = (page - 1) * pageSize;
    return {
      items: items.slice(offset, offset + pageSize),
      total,
      page,
      pageSize,
      totalPages: Math.max(1, Math.ceil(total / pageSize)),
    };
  }

  const offset = (page - 1) * pageSize;
  const rows = await listPublishedProductsForStorefront(supabase, {
    ...listOptions,
    sort: params.sort === "newest" ? "newest" : "display_order",
    limit: pageSize,
    offset,
  });
  const ids = rows.map((r) => r.id);
  const items = await enrichProductListItems(ids, rows);

  return {
    items,
    total,
    page,
    pageSize,
    totalPages: total === 0 ? 0 : Math.ceil(total / pageSize),
  };
}

export async function getFeaturedProductsSafe(
  limit = HOMEPAGE_FEATURED_LIMIT,
): Promise<ProductListItem[]> {
  return storefrontSafe("featured products", () => getFeaturedProducts(limit), []);
}

export async function getRecentProductsSafe(
  limit = HOMEPAGE_RECENT_LIMIT,
): Promise<ProductListItem[]> {
  return storefrontSafe("recent products", () => getRecentProducts(limit), []);
}

export async function getFeaturedProducts(limit = HOMEPAGE_FEATURED_LIMIT): Promise<ProductListItem[]> {
  const supabase = await createClient();
  const rows = await listPublishedProductsForStorefront(supabase, {
    featuredOnly: true,
    limit,
    sort: "display_order",
  });
  const ids = rows.map((r) => r.id);
  return enrichProductListItems(ids, rows);
}

export async function getRecentProducts(limit = HOMEPAGE_RECENT_LIMIT): Promise<ProductListItem[]> {
  const supabase = await createClient();
  const rows = await listPublishedProductsForStorefront(supabase, {
    limit,
    sort: "newest",
  });
  const ids = rows.map((r) => r.id);
  return enrichProductListItems(ids, rows);
}

export async function getStorefrontProductCategories(
  productId: string,
): Promise<Pick<Category, "name" | "slug">[]> {
  const supabase = await createClient();
  const links = await listCategoriesForProduct(supabase, productId);
  if (links.length === 0) return [];
  const all = await listActiveCategories(supabase);
  const ids = new Set(links.map((l) => l.category_id));
  return all.filter((c) => ids.has(c.id)).map((c) => mapCategoryRow(c));
}

export async function getStorefrontRelatedProducts(
  excludeProductId: string,
  categorySlug: string | undefined,
  limit = 4,
): Promise<ProductListItem[]> {
  if (!categorySlug) return [];
  try {
    const result = await getStorefrontProductList({
      categorySlug,
      page: 1,
      pageSize: limit + 1,
    });
    return result.items.filter((item) => item.id !== excludeProductId).slice(0, limit);
  } catch {
    return [];
  }
}

export async function getStorefrontProductDetail(slug: string): Promise<Product | null> {
  const supabase = await createClient();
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
