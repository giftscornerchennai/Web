import type { Product, ProductListItem } from "@/types/catalog";
import type { ProductImageRow, ProductRow } from "@/types/database";

export function mapProductRow(row: ProductRow, images?: ProductImageRow[]): Product {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    sku: row.sku,
    shortDescription: row.short_description,
    description: row.description,
    material: row.material,
    productType: row.product_type,
    dimensions: row.dimensions,
    weight: row.weight !== null ? Number(row.weight) : null,
    minimumOrderQuantity: row.minimum_order_quantity,
    allowsCustomisation: row.allows_customisation,
    customisationDetails: row.customisation_details,
    processingDays: row.processing_days,
    availabilityStatus: row.availability_status,
    isFeatured: row.is_featured,
    displayOrder: row.display_order,
    images: images?.map(mapProductImageRow),
  };
}

function mapProductImageRow(row: ProductImageRow) {
  return {
    id: row.id,
    productId: row.product_id,
    imageUrl: row.image_url,
    altText: row.alt_text,
    isPrimary: row.is_primary,
    displayOrder: row.display_order,
  };
}

export function mapProductListItem(
  row: ProductRow,
  options?: {
    primaryImageUrl?: string | null;
    startingUnitPrice?: number | null;
    currency?: string;
  },
): ProductListItem {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    shortDescription: row.short_description,
    imageUrl: options?.primaryImageUrl ?? null,
    minimumOrderQuantity: row.minimum_order_quantity,
    startingUnitPrice: options?.startingUnitPrice ?? null,
    currency: options?.currency ?? "INR",
    allowsCustomisation: row.allows_customisation,
    createdAt: row.created_at,
  };
}
