import { z } from "zod";
import { AppError } from "@/lib/errors";
import { createClient } from "@/lib/supabase/server";
import {
  getPublishedProductBySlug,
  listPublishedProducts,
} from "@/repositories/product.repository";
import { listImagesForProduct } from "@/repositories/product-image.repository";
import { listPricingTiersForProduct } from "@/repositories/pricing.repository";
import { mapProductListItem, mapProductRow } from "@/services/mappers/product.mapper";
import { mapPricingTierRow } from "@/services/mappers/pricing.mapper";
import { startingUnitPriceFromTiers } from "@/lib/pricing-display";
import type { Product, ProductListItem } from "@/types/catalog";

const slugSchema = z
  .string()
  .min(1)
  .max(120)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers, and hyphens.");

const NOT_READY =
  "Product writes are disabled until admin authentication and service-role tooling ship in a later milestone.";

/** Legacy admin form schema — kept so placeholder admin routes compile; actions return NOT_READY. */
export const createProductSchema = z.object({
  name: z.string().min(1).max(200),
  slug: slugSchema,
});

export async function getCatalogProducts(): Promise<ProductListItem[]> {
  const supabase = await createClient();
  const rows = await listPublishedProducts(supabase);

  const items: ProductListItem[] = [];
  for (const row of rows) {
    const images = await listImagesForProduct(supabase, row.id);
    const primary = images.find((img) => img.is_primary) ?? images[0];
    const tiers = await listPricingTiersForProduct(supabase, row.id);
    const start = startingUnitPriceFromTiers(tiers);
    items.push(
      mapProductListItem(row, {
        primaryImageUrl: primary?.image_url,
        imageFocalX: primary?.focal_x ?? 50,
        imageFocalY: primary?.focal_y ?? 50,
        startingUnitPrice: start?.price ?? null,
        currency: start?.currency ?? "INR",
      }),
    );
  }
  return items;
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const parsed = slugSchema.safeParse(slug);
  if (!parsed.success) return null;

  const supabase = await createClient();
  const row = await getPublishedProductBySlug(supabase, parsed.data);
  if (!row) return null;

  const [images, tiers] = await Promise.all([
    listImagesForProduct(supabase, row.id),
    listPricingTiersForProduct(supabase, row.id),
  ]);
  const product = mapProductRow(row, images);
  product.pricingTiers = tiers.map(mapPricingTierRow);
  return product;
}

export async function getAdminProducts(): Promise<Product[]> {
  throw new AppError(NOT_READY, "NOT_IMPLEMENTED", 501);
}

export async function getAdminProduct(id: string): Promise<Product | null> {
  z.string().uuid().parse(id);
  throw new AppError(NOT_READY, "NOT_IMPLEMENTED", 501);
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export async function createProduct(_input: unknown): Promise<Product> {
  throw new AppError(NOT_READY, "NOT_IMPLEMENTED", 501);
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export async function updateProductById(_id: string, _input: unknown): Promise<Product> {
  throw new AppError(NOT_READY, "NOT_IMPLEMENTED", 501);
}
