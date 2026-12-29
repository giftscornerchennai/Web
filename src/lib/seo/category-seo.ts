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
  "baby-shower-return-gifts": {
    metaTitle: "Baby shower return gifts in Chennai",
    metaDescription:
      "Baby shower and seemantham return gifts in Chennai—custom labels, bulk MOQ tiers, and combo hampers. Tamil Nadu delivery confirmed per order on WhatsApp.",
    h1: "Baby shower return gifts",
    imageAlt: "Baby shower return gifts from Gifts Corner Chennai",
    intro:
      "Favours for seemantham and baby shower guest lists—bottles, bags, and combo sets with personalisation on select pieces. Chennai team; enquire for South Tamil Nadu.",
  },
  "house-warming-return-gifts": {
    metaTitle: "House warming return gifts in Chennai",
    metaDescription:
      "Griha pravesh and house warming return gifts in Chennai—brass, steel, and combo favours with bulk pricing. Serving Tamil Nadu via WhatsApp enquiry.",
    h1: "House warming return gifts",
    imageAlt: "House warming return gifts for griha pravesh in Chennai",
    intro:
      "Thoughtful favours for house warming and griha pravesh—traditional and practical picks with clear MOQs. Custom packaging discussed on enquiry.",
  },
  "wedding-return-gifts": {
    metaTitle: "Wedding return gifts in Chennai",
    metaDescription:
      "Wedding return gifts and nichayathartham favours in Chennai—bulk MOQ pricing, customisation, and pan-Tamil Nadu delivery on enquiry.",
    h1: "Wedding return gifts",
    imageAlt: "Wedding return gifts curated in Chennai",
    intro:
      "Curated wedding favours for large guest lists—steel, brass, bottles, and hampers with tiered pricing. Confirm designs and delivery on WhatsApp.",
  },
  "puberty-ceremony-return-gifts": {
    metaTitle: "Puberty ceremony return gifts in Chennai",
    metaDescription:
      "Puberty ceremony (ritu shuddhi) return gifts in Chennai—traditional and contemporary favours with bulk MOQ. Tamil Nadu delivery on enquiry.",
    h1: "Puberty ceremony return gifts",
    imageAlt: "Puberty ceremony return gifts from Gifts Corner Chennai",
    intro:
      "Return gifts for puberty ceremony celebrations—meaningful favours with quantity pricing for family and community events across Tamil Nadu.",
  },
  "upanayanam-return-gifts": {
    metaTitle: "Upanayanam return gifts in Chennai",
    metaDescription:
      "Upanayanam and sacred thread ceremony return gifts in Chennai—brass pooja items and traditional favours. Bulk orders across Tamil Nadu.",
    h1: "Upanayanam return gifts",
    imageAlt: "Upanayanam return gifts and pooja favours in Chennai",
    intro:
      "Traditional favours for upanayanam ceremonies—brass, kumkum sets, and curated combos with MOQ-friendly tiers. Enquire on WhatsApp.",
  },
  "wedding-anniversary-return-gifts": {
    metaTitle: "Wedding anniversary return gifts in Chennai",
    metaDescription:
      "Wedding anniversary and milestone celebration return gifts in Chennai—personalised favours and bulk pricing. Tamil Nadu delivery on enquiry.",
    h1: "Wedding anniversary return gifts",
    imageAlt: "Wedding anniversary return gifts from Gifts Corner Chennai",
    intro:
      "Celebrate milestones with thoughtful return gifts—custom engraving and combo options for intimate or large gatherings in Chennai and Tamil Nadu.",
  },
  "corporate-return-gifts": {
    metaTitle: "Corporate return gifts in Chennai",
    metaDescription:
      "Corporate gifting and event favours in Chennai—logo customisation, bulk MOQ, and practical steel, bottle, and bag picks. Pan-India shipping on enquiry.",
    h1: "Corporate return gifts",
    imageAlt: "Corporate return gifts and event favours from Gifts Corner Chennai",
    intro:
      "Employee events, conferences, and client gifts with branding options on select products. Chennai-based; confirm timelines and MOQ on WhatsApp.",
  },
  "birthday-return-gifts": {
    metaTitle: "Birthday return gifts in Chennai",
    metaDescription:
      "Birthday party return gifts for kids and adults in Chennai—budget to premium picks under ₹99–₹200+ tiers. Bulk MOQ; Tamil Nadu delivery on enquiry.",
    h1: "Birthday return gifts",
    imageAlt: "Birthday party return gifts in Chennai",
    intro:
      "Party favours for birthdays at school, home, or venue—mix bottles, bags, and small combos with quantity pricing for every guest count.",
  },
  "return-gifts-under-99": {
    metaTitle: "Return gifts under ₹99 in Chennai",
    metaDescription:
      "Affordable return gifts under ₹99 per piece in Chennai—budget party favours for weddings, birthdays, and bulk events. MOQ-friendly tiers; Tamil Nadu delivery.",
    h1: "Return gifts under ₹99",
    imageAlt: "Budget return gifts under ninety-nine rupees in Chennai",
    intro:
      "Value favours for large guest lists—assign products in this combo category in admin. Chennai-based; delivery across Tamil Nadu on enquiry.",
  },
  "return-gifts-under-199": {
    metaTitle: "Return gifts under ₹199 in Chennai",
    metaDescription:
      "Return gifts under ₹199 per piece in Chennai—wedding, birthday, and event favours with bulk MOQ pricing. Tamil Nadu delivery on WhatsApp enquiry.",
    h1: "Return gifts under ₹199",
    imageAlt: "Return gifts under one ninety-nine rupees in Chennai",
    intro:
      "Mid-budget combo picks under ₹199 per piece—ideal when you want quality without premium pricing. Enquire for customisation and bulk tiers.",
  },
  "return-gifts-200-and-above": {
    metaTitle: "Return gifts ₹200 and above in Chennai",
    metaDescription:
      "Premium return gifts from ₹200 per piece in Chennai—wedding, corporate, and celebration favours. Bulk MOQ and customisation; Tamil Nadu delivery.",
    h1: "Return gifts ₹200 and above",
    imageAlt: "Premium return gifts two hundred rupees and above in Chennai",
    intro:
      "Higher-value favours and hampers from ₹200 upward—curate this shelf in admin by assigning premium products. Confirm MOQ and delivery on WhatsApp.",
  },
};

export function categorySeoForSlug(slug: string): CategorySeoEntry | undefined {
  return categorySeoBySlug[slug];
}

export function categoryImageAlt(slug: string, categoryName: string): string {
  return categorySeoForSlug(slug)?.imageAlt ?? `${categoryName} return gifts — Gifts Corner Chennai`;
}