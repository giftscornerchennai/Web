import type { PricingTier } from "@/types/catalog";
import type { PricingTierRow } from "@/types/database";
import { formatPrice } from "@/lib/format";

export function percentOffFromMrp(mrp: number, salePrice: number): number | null {
  if (!Number.isFinite(mrp) || !Number.isFinite(salePrice) || mrp <= 0 || salePrice <= 0) {
    return null;
  }
  if (mrp <= salePrice) return null;
  return Math.round(((mrp - salePrice) / mrp) * 100);
}

export function hasMrpDiscount(
  mrp: number | null | undefined,
  salePrice: number | null | undefined,
): boolean {
  if (mrp == null || salePrice == null) return false;
  return percentOffFromMrp(mrp, salePrice) != null;
}

export function startingUnitPriceFromTiers(
  tiers: Array<Pick<PricingTier, "unitPrice" | "currency"> | Pick<PricingTierRow, "unit_price" | "currency">>,
): { price: number; currency: string } | null {
  if (tiers.length === 0) return null;
  const unitPriceOf = (tier: (typeof tiers)[number]) =>
    "unitPrice" in tier ? tier.unitPrice : tier.unit_price;
  let best = tiers[0];
  for (const tier of tiers) {
    if (Number(unitPriceOf(tier)) < Number(unitPriceOf(best))) best = tier;
  }
  return { price: Number(unitPriceOf(best)), currency: best.currency };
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

export function tierForQuantity(tiers: PricingTier[], quantity: number): PricingTier | null {
  if (quantity <= 0 || tiers.length === 0) return null;
  return (
    tiers.find((tier) => {
      const max = tier.maximumQuantity ?? Number.POSITIVE_INFINITY;
      return quantity >= tier.minimumQuantity && quantity <= max;
    }) ?? null
  );
}

/**
 * Quick-pick quantity chips: MOQ first, then 50 pcs when MOQ is below 50, then +50 pcs per chip.
 * e.g. MOQ 30 → 30, 50, 100, 150, 200 · MOQ 50 → 50, 100, 150, 200, 250
 */
export function quantityPresets(moq: number, count = 5): number[] {
  const start = Math.max(1, Math.round(moq));
  const step = 50;
  const presets: number[] = [start];

  if (start < step) {
    presets.push(step);
  }

  let next = presets[presets.length - 1]! + step;
  while (presets.length < Math.max(1, count)) {
    presets.push(next);
    next += step;
  }

  return presets;
}