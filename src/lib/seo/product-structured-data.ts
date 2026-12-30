import type { AvailabilityStatus } from "@/types/database";
import type { PricingTier } from "@/types/catalog";
import { seoConfig } from "@/lib/seo/config";
import { absoluteUrl } from "@/lib/seo/site-url";
import {
  resolveUnitPriceForQuantityCatalog,
  formatTierQuantityRange,
  tierForQuantity,
} from "@/lib/pricing-display";

const PIECE_UNIT_CODE = "C62";

export type ProductStructuredDataInput = {
  name: string;
  slug: string;
  description?: string | null;
  images: string[];
  sku?: string | null;
  availabilityStatus: AvailabilityStatus;
  minimumOrderQuantity: number;
  pricingTiers: PricingTier[];
};

function stripHtml(text: string): string {
  return text.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

function productDescription(input: ProductStructuredDataInput): string | undefined {
  const raw = input.description?.trim();
  if (!raw) return undefined;
  const plain = stripHtml(raw);
  return plain.length > 0 ? plain : undefined;
}

/** Google-rich-results-safe absolute HTTPS image URLs only. */
export function normalizeStructuredDataImageUrls(urls: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const url of urls) {
    const normalized = toAbsoluteHttpsImageUrl(url);
    if (!normalized || seen.has(normalized)) continue;
    seen.add(normalized);
    out.push(normalized);
  }
  return out;
}

function toAbsoluteHttpsImageUrl(url: string): string | null {
  const trimmed = url.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith("https://")) return trimmed;
  if (trimmed.startsWith("//")) return `https:${trimmed}`;
  if (trimmed.startsWith("/")) return absoluteUrl(trimmed);
  return null;
}

/**
 * Google Product snippet ItemAvailability values (Search Central).
 * `made_to_order` is not PreOrder (no release date on PDP) — orderable bulk fulfilment uses LimitedAvailability.
 */
export function schemaOrgAvailability(status: AvailabilityStatus): string {
  switch (status) {
    case "unavailable":
      return "https://schema.org/OutOfStock";
    case "made_to_order":
      return "https://schema.org/LimitedAvailability";
    default:
      return "https://schema.org/InStock";
  }
}

function formatOfferPrice(amount: number): string {
  if (!Number.isFinite(amount) || amount <= 0) return "";
  return amount.toFixed(2);
}

function isValidOfferCurrency(currency: string): boolean {
  return /^[A-Z]{3}$/.test(currency.trim());
}

type ValidTier = PricingTier & { unitPrice: number; currency: string };

function validPricingTiers(tiers: PricingTier[]): ValidTier[] {
  return tiers.filter(
    (t): t is ValidTier =>
      Number.isFinite(t.unitPrice) &&
      t.unitPrice > 0 &&
      isValidOfferCurrency(t.currency ?? "INR"),
  );
}

/**
 * Customer-visible unit offer at MOQ (matches PDP default quantity logic).
 * Returns null for enquiry-only / incomplete tier data.
 */
export function primaryUnitOfferAtMoq(
  tiers: ValidTier[],
  minimumOrderQuantity: number,
): { unitPrice: number; currency: string } | null {
  if (tiers.length === 0) return null;
  const moq = Math.max(1, Math.round(minimumOrderQuantity));
  const matchedTier = tierForQuantity(tiers, moq);
  const unitPrice = resolveUnitPriceForQuantityCatalog(tiers, moq);
  if (unitPrice == null || unitPrice <= 0 || !matchedTier) return null;
  const currency = matchedTier.currency.trim().toUpperCase();
  return { unitPrice, currency };
}

function unitPriceSpecification(tier: ValidTier): Record<string, unknown> {
  return {
    "@type": "UnitPriceSpecification",
    price: formatOfferPrice(tier.unitPrice),
    priceCurrency: tier.currency.trim().toUpperCase(),
    name: formatTierQuantityRange(tier),
    referenceQuantity: {
      "@type": "QuantitativeValue",
      value: 1,
      unitCode: PIECE_UNIT_CODE,
    },
  };
}

/**
 * Builds a complete Offer or undefined when quotation-only (no emit = no GSC price errors).
 */
export function buildProductOfferStructuredData(
  input: ProductStructuredDataInput,
): Record<string, unknown> | undefined {
  if (input.availabilityStatus === "unavailable") {
    return undefined;
  }

  const tiers = validPricingTiers(input.pricingTiers);
  const primary = primaryUnitOfferAtMoq(tiers, input.minimumOrderQuantity);
  if (!primary) return undefined;

  const moq = Math.max(1, Math.round(input.minimumOrderQuantity));
  const price = formatOfferPrice(primary.unitPrice);
  if (!price) return undefined;

  const offer: Record<string, unknown> = {
    "@type": "Offer",
    url: absoluteUrl(`/product/${input.slug}`),
    price,
    priceCurrency: primary.currency,
    availability: schemaOrgAvailability(input.availabilityStatus),
    seller: {
      "@type": "Organization",
      name: seoConfig.legalName,
      url: absoluteUrl("/"),
    },
  };

  if (moq > 1) {
    offer.eligibleQuantity = {
      "@type": "QuantitativeValue",
      minValue: moq,
      unitCode: PIECE_UNIT_CODE,
    };
  }

  const specs =
    tiers.length > 1
      ? tiers.map((tier) => unitPriceSpecification(tier))
      : [unitPriceSpecification(tiers[0]!)];

  offer.priceSpecification =
    specs.length === 1 ? specs[0] : specs;

  return offer;
}

export function buildProductStructuredDataGraph(
  input: ProductStructuredDataInput,
): Record<string, unknown> {
  const images = normalizeStructuredDataImageUrls(input.images);
  const sku = input.sku?.trim();

  const graph: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: input.name.trim(),
    brand: {
      "@type": "Brand",
      name: seoConfig.siteName,
    },
  };

  const description = productDescription(input);
  if (description) graph.description = description;
  if (images.length > 0) graph.image = images;
  if (sku) graph.sku = sku;

  const offers = buildProductOfferStructuredData(input);
  if (offers) {
    graph.offers = offers;
  }

  return graph;
}