/**
 * SEO copy for active storefront categories (code-owned; does not change Supabase slugs or products).
 * When admin category.description is empty, intro + metadata fall back here.
 */
export type CategorySeoEntry = {
  metaTitle: string;
  metaDescription: string;
  h1: string;
  /** Optional smaller line after em dash on the category H1. */
  h1Accent?: string;
  /** Visible intro when CMS description is empty (one to two short lines). */
  intro: string;
  /** Category card / listing image alt when CMS has no custom text. */
  imageAlt: string;
};

export const categorySeoBySlug: Record<string, CategorySeoEntry> = {
  "stainless-steel": {
    metaTitle: "Customised stainless steel return gifts in Chennai",
    metaDescription:
      "Stainless steel return gifts for weddings, house warming, and poojas in Chennai. Durable favours with quantity tiers—personalisation on select pieces. Tamil Nadu delivery on WhatsApp enquiry.",
    h1: "Stainless Steel Return Gifts",
    h1Accent: "Steel Boxes, Plates & Dabara Sets.",
    imageAlt: "Stainless steel return gift collection from Gifts Corner Chennai",
    intro:
      "Explore practical steel boxes, steel plates, and coffee dabara sets—rust-proof, customisable, and available at bulk wholesale prices for all events.",
  },
  brass: {
    metaTitle: "Brass return gifts and pooja favours in Chennai",
    metaDescription:
      "Traditional brass return gifts for weddings, upanayanam, and festivals in Chennai. Kumkum boxes, lamps, and favour sets with MOQ-friendly pricing. Enquire for bulk orders across Tamil Nadu.",
    h1: "Traditional Brass Pooja Items",
    imageAlt: "Brass return gifts and pooja favours from Gifts Corner Chennai",
    intro:
      "Explore pure brass pooja items—including traditional diyas, hand bells, pooja plates, spice boxes, and brass coffee dabara. Heirloom-quality, auspicious, and available at bulk wholesale prices for all events.",
  },
  bottles: {
    metaTitle: "Customised bottles and tumblers for return gifts",
    metaDescription:
      "Return gift bottles and tumblers in Chennai—stainless and insulated styles for weddings, birthdays, and corporate events. Custom labels and bulk MOQ tiers. Pan-Tamil Nadu via WhatsApp.",
    h1: "Return Gift Bottles & Flask Sets | Bulk & Customisable",
    imageAlt: "Return gift bottles and tumblers curated in Chennai",
    intro:
      "Shop return gift water bottles and insulated flask. Leak-proof, customisable, and available in bulk for weddings, baby showers, housewarmings, and birthdays.",
  },
  containers: {
    metaTitle: "Gift containers and kumkum boxes in Chennai",
    metaDescription:
      "Return gift containers, kumkum boxes, and favour tins in Chennai for weddings and baby showers. Customisation and bulk quantity pricing. Shop online; confirm orders on WhatsApp.",
    h1: "Return gift containers and kumkum boxes",
    imageAlt: "Return gift containers and kumkum boxes in Chennai",
    intro:
      "Boxes, tins, and kumkum sets for wedding and baby shower favours—pair with brass or steel pieces for hampers. Custom packaging discussed per design on enquiry.",
  },
  trays: {
    metaTitle: "Gift trays and serving bowls for return gifts",
    metaDescription:
      "Decorative trays and bowls for wedding and housewarming return gifts in Chennai. Stainless and brass-friendly pairings for bulk guest lists. MOQ tiers; Tamil Nadu delivery on enquiry.",
    h1: "Gift trays and serving bowls",
    imageAlt: "Decorative gift trays and bowls for Chennai celebrations",
    intro:
      "Trays and bowls for sweets, nuts, or multi-item favours at weddings and griha pravesh. Quantity pricing on each listing; bulk packing available on WhatsApp enquiry.",
  },
  "jute-bags": {
    metaTitle: "Jute and fabric return gift bags in Chennai",
    metaDescription:
      "Eco-friendly jute and fabric bags for wedding and birthday return gifts in Chennai. Fill with bottles, sweets, or combos; bulk MOQ pricing. Custom print options via WhatsApp enquiry.",
    h1: "Jute Bags | Eco-Friendly & Customisable in Bulk",
    imageAlt: "Jute and fabric return gift bags for events in Chennai",
    intro:
      "Eco-friendly jute return gift bags—perfect as thamboolam bags, potlis, and event totes. Reusable, durable, and customisable with names or dates, available in bulk for weddings, housewarmings (Griha Pravesh), baby showers, and Navratri Golu.",
  },
  flask: {
    metaTitle: "Return gift flasks and vacuum sets in Chennai",
    metaDescription:
      "Insulated flask and vacuum gift sets for weddings, housewarmings, and birthdays in Chennai. Leak-proof, customisable favours with bulk MOQ tiers. Enquire on WhatsApp.",
    h1: "Return Gift Flasks & Vacuum Sets | Bulk & Customisable",
    imageAlt: "Return gift flasks and vacuum sets from Gifts Corner Chennai",
    intro:
      "Shop insulated flask and vacuum gift sets—leak-proof, customisable, and available in bulk for weddings, housewarmings, baby showers, and birthdays.",
  },
};

export function categorySeoForSlug(slug: string): CategorySeoEntry | undefined {
  return categorySeoBySlug[slug];
}

export function categoryImageAlt(slug: string, categoryName: string): string {
  return categorySeoForSlug(slug)?.imageAlt ?? `${categoryName} return gifts — Gifts Corner Chennai`;
}