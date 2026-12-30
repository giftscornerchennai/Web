# Milestone 9.4 — Product structured data

## Source of truth

- Storefront **unit prices**: `pricing_tiers` via `getStorefrontProductDetail` → `product.pricingTiers`.
- **MOQ**: `products.minimum_order_quantity` → `product.minimumOrderQuantity`.
- **PDP display / cart**: `resolveUnitPriceForQuantityCatalog`, `startingUnitPriceFromTiers` (`src/lib/pricing-display.ts`).
- **JSON-LD**: `src/lib/seo/product-structured-data.ts` (same tier resolution at MOQ as the PDP default quantity).

## Rules

| Case | `offers` in JSON-LD |
|------|---------------------|
| Valid INR tier(s), in stock / made to order | Complete `Offer` with `price`, `priceCurrency`, `UnitPriceSpecification`, optional `eligibleQuantity` when MOQ &gt; 1 |
| No tiers, zero price, tier gap at MOQ | **Omit** `offers` (enquiry-only; avoids GSC invalid Offer) |
| `unavailable` | **Omit** `offers` |

No reviews, ratings, GTIN, or fabricated availability.

**Availability (Google ItemAvailability):** `available` → `InStock`; `made_to_order` → `LimitedAvailability` (not `PreOrder` — no release date on PDP); `unavailable` → omit `offers`.

Products **without** a complete `offers` block (and without reviews/aggregateRating) may still parse as `Product` but are **not guaranteed** Product **price** rich results in Google.

## Validation

```bash
node scripts/validate-milestone-9-4.mjs
```

Post-deploy: [Google Rich Results Test](https://search.google.com/test/rich-results) on live product URLs.