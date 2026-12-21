import type { Product, ProductCardImageSlide, ProductListItem } from "@/types/catalog";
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
    mrpPerPiece: row.mrp != null ? Number(row.mrp) : null,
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
    focalX: row.focal_x ?? 50,
    focalY: row.focal_y ?? 50,
  };
}

export function mapProductListItem(
  row: ProductRow,
  options?: {
    primaryImageUrl?: string | null;
    imageFocalX?: number;
    imageFocalY?: number;
    startingUnitPrice?: number | null;
    currency?: string;
    cardImages?: ProductCardImageSlide[];
  },
): ProductListItem {
  const cardImages = options?.cardImages ?? [];
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    shortDescription: row.short_description,
    imageUrl: options?.primaryImageUrl ?? null,
    imageFocalX: options?.imageFocalX ?? 50,
    imageFocalY: options?.imageFocalY ?? 50,
    cardImages,
    minimumOrderQuantity: row.minimum_order_quantity,
    startingUnitPrice: options?.startingUnitPrice ?? null,
    mrpPerPiece: row.mrp != null ? Number(row.mrp) : null,
    currency: options?.currency ?? "INR",
    allowsCustomisation: row.allows_customisation,
    createdAt: row.created_at,
  };
}
