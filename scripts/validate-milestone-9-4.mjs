/**
 * Milestone 9.4 — Product Offer rules (fixture-based, mirrors product-structured-data.ts).
 * Run: node scripts/validate-milestone-9-4.mjs
 */

/** Same logic as resolveUnitPriceForQuantityCatalog (pricing-display.ts). */
function resolveUnitPriceForQuantityCatalog(tiers, quantity) {
  if (quantity <= 0 || tiers.length === 0) return null;
  const match = tiers.find((tier) => {
    const max = tier.maximumQuantity ?? Number.POSITIVE_INFINITY;
    return quantity >= tier.minimumQuantity && quantity <= max;
  });
  return match ? match.unitPrice : null;
}

function formatTierQuantityRange(tier) {
  if (tier.maximumQuantity != null) {
    return `${tier.minimumQuantity}–${tier.maximumQuantity} pcs`;
  }
  return `${tier.minimumQuantity}+ pcs`;
}

let failed = 0;

function assert(cond, msg) {
  if (!cond) {
    console.error("FAIL:", msg);
    failed += 1;
  }
}

const PIECE = "C62";

function formatOfferPrice(amount) {
  if (!Number.isFinite(amount) || amount <= 0) return "";
  return amount.toFixed(2);
}

function tier(min, max, unitPrice) {
  return {
    id: `t-${min}`,
    productId: "p1",
    minimumQuantity: min,
    maximumQuantity: max,
    unitPrice,
    currency: "INR",
  };
}

function validTiers(tiers) {
  return tiers.filter((t) => Number.isFinite(t.unitPrice) && t.unitPrice > 0 && t.currency === "INR");
}

function primaryAtMoq(tiers, moq) {
  const v = validTiers(tiers);
  if (v.length === 0) return null;
  const qty = Math.max(1, Math.round(moq));
  const unitPrice = resolveUnitPriceForQuantityCatalog(v, qty);
  if (unitPrice == null || unitPrice <= 0) return null;
  return { unitPrice, currency: "INR" };
}

function buildOffer({ availabilityStatus, minimumOrderQuantity, pricingTiers }) {
  if (availabilityStatus === "unavailable") return undefined;
  const tiers = validTiers(pricingTiers);
  const primary = primaryAtMoq(tiers, minimumOrderQuantity);
  if (!primary) return undefined;
  const price = formatOfferPrice(primary.unitPrice);
  if (!price) return undefined;
  const moq = Math.max(1, Math.round(minimumOrderQuantity));
  const offer = {
    "@type": "Offer",
    price,
    priceCurrency: primary.currency,
    availability:
      availabilityStatus === "made_to_order"
        ? "https://schema.org/LimitedAvailability"
        : "https://schema.org/InStock",
  };
  if (moq > 1) {
    offer.eligibleQuantity = { "@type": "QuantitativeValue", minValue: moq, unitCode: PIECE };
  }
  if (tiers.length > 1) {
    offer.priceSpecification = tiers.map((t) => ({
      "@type": "UnitPriceSpecification",
      price: formatOfferPrice(t.unitPrice),
      priceCurrency: "INR",
      name: formatTierQuantityRange(t),
    }));
  }
  return offer;
}

const customisedOffer = buildOffer({
  availabilityStatus: "made_to_order",
  minimumOrderQuantity: 50,
  pricingTiers: [tier(50, 99, 85), tier(100, null, 78)],
});
assert(customisedOffer?.price === "85.00", "customised price at MOQ");
assert(customisedOffer?.eligibleQuantity?.minValue === 50, "customised MOQ");
assert(customisedOffer?.priceSpecification?.length === 2, "multi-tier specs");

const fixedOffer = buildOffer({
  availabilityStatus: "available",
  minimumOrderQuantity: 1,
  pricingTiers: [tier(1, null, 120)],
});
assert(fixedOffer?.price === "120.00", "fixed price");
assert(fixedOffer?.eligibleQuantity === undefined, "MOQ 1 no eligibleQuantity");

const multi = primaryAtMoq([tier(50, 99, 90), tier(100, null, 70)], 50);
assert(multi?.unitPrice === 90, "MOQ tier not global minimum");

assert(
  buildOffer({
    availabilityStatus: "available",
    minimumOrderQuantity: 10,
    pricingTiers: [],
  }) === undefined,
  "enquiry-only no Offer",
);

assert(
  buildOffer({
    availabilityStatus: "unavailable",
    minimumOrderQuantity: 1,
    pricingTiers: [tier(1, null, 50)],
  }) === undefined,
  "unavailable no Offer",
);

assert(
  buildOffer({
    availabilityStatus: "available",
    minimumOrderQuantity: 1,
    pricingTiers: [tier(1, null, 0)],
  }) === undefined,
  "zero price rejected",
);

if (failed === 0) {
  console.log("PASS: Milestone 9.4 product offer rules (%s checks).", 8);
} else {
  console.error("FAIL: %s check(s) failed.", failed);
  process.exit(1);
}