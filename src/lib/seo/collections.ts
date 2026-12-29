/**
 * SEO overrides for planned curated collections (Phase A: create matching categories in admin).
 * When a category slug exists here, metadata and fallbacks use these strings instead of generics.
 */
export type CollectionSeoEntry = {
  /** If set, used as meta title instead of "{category name} return gifts" */
  metaTitle?: string;
  /** If set, used when category description is empty in CMS */
  metaDescription: string;
  /** Optional visible intro fallback on category page */
  introFallback?: string;
};

export const plannedCollectionSeoBySlug: Record<string, CollectionSeoEntry> = {
  "return-gifts-under-99": {
    metaTitle: "Return gifts under ₹99",
    metaDescription:
      "Affordable return gifts under ₹99 per piece in Chennai—budget party favours for weddings, birthdays, and bulk events. MOQ-friendly tiers; delivery across Tamil Nadu.",
    introFallback:
      "Budget return gifts under ₹99—ideal for large guest lists. Based in Chennai; delivery across Tamil Nadu including South Tamil Nadu.",
  },
  "baby-shower-combos": {
    metaTitle: "Baby shower combo return gifts",
    metaDescription:
      "Baby shower combo hampers and return gift sets in Chennai—customised packaging, bulk MOQ, and quantity pricing. Serving Tamil Nadu via WhatsApp enquiry.",
    introFallback:
      "Curated baby shower combos and hamper-style return gifts with personalisation options. Chennai-based; enquire for South Tamil Nadu delivery.",
  },
  "house-warming-combos": {
    metaTitle: "House warming combo return gifts",
    metaDescription:
      "House warming (griha pravesh) combo return gifts in Chennai—thoughtful favours and bundled sets for your guest list. Bulk orders across Tamil Nadu.",
    introFallback:
      "House warming combo sets for griha pravesh celebrations—customised return gifts with clear MOQs. Chennai team; Tamil Nadu delivery on enquiry.",
  },
  "return-gifts-under-199": {
    metaTitle: "Return gifts under ₹199",
    metaDescription:
      "Return gifts under ₹199 per piece in Chennai—value favours for weddings, birthdays, and bulk events. MOQ-friendly pricing; Tamil Nadu delivery on enquiry.",
    introFallback:
      "Curated picks under ₹199 per piece for medium-sized guest lists. Chennai-based team; WhatsApp support across Tamil Nadu.",
  },
  "return-gifts-200-and-above": {
    metaTitle: "Return gifts ₹200 and above",
    metaDescription:
      "Premium return gifts from ₹200 per piece in Chennai—wedding, corporate, and celebration favours with customisation. Bulk MOQ tiers across Tamil Nadu.",
    introFallback:
      "Higher-value return gifts and combo sets from ₹200 upward—ideal when you want a richer favour. Enquire for bulk pricing and delivery in Tamil Nadu.",
  },
};

export function collectionSeoForSlug(slug: string): CollectionSeoEntry | undefined {
  return plannedCollectionSeoBySlug[slug];
}