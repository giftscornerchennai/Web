import type { PricingTier } from "@/types/catalog";
import type { PricingTierRow } from "@/types/database";
import { formatPrice } from "@/lib/format";

export function startingUnitPriceFromTiers(
  tiers: Pick<PricingTierRow, "unit_price" | "currency" | "minimum_quantity">[],
): { price: number; currency: string } | null {
  if (tiers.length === 0) return null;
  let best = tiers[0];
  for (const tier of tiers) {
    if (Number(tier.unit_price) < Number(best.unit_price)) best = tier;
  }
  return { price: Number(best.unit_price), currency: best.currency };
}

export function formatTierQuantityRange(tier: PricingTier): string {
  if (tier.maximumQuantity != null) {
    return `${tier.minimumQuantity}–${tier.maximumQuantity} pcs`;
  }
  return `${tier.minimumQuantity}+ pcs`;
}

export function formatTierLine(tier: PricingTier): string {
  return `${formatTierQuantityRange(tier)} · ${formatPrice(tier.unitPrice, tier.currency)} / pc`;
}

export function resolveUnitPriceForQuantityCatalog(
  tiers: PricingTier[],
  quantity: number,
): number | null {
  if (quantity <= 0 || tiers.length === 0) return null;
  const match = tiers.find((tier) => {
    const max = tier.maximumQuantity ?? Number.POSITIVE_INFINITY;
    return quantity >= tier.minimumQuantity && quantity <= max;
  });
  return match ? match.unitPrice : null;
}