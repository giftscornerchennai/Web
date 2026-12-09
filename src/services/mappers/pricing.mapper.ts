import type { PricingTier } from "@/types/catalog";
import type { PricingTierRow } from "@/types/database";

export function mapPricingTierRow(row: PricingTierRow): PricingTier {
  return {
    id: row.id,
    productId: row.product_id,
    minimumQuantity: row.minimum_quantity,
    maximumQuantity: row.maximum_quantity,
    unitPrice: Number(row.unit_price),
    currency: row.currency,
  };
}