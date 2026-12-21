import { allProductsLabel } from "@/config/site";
import { siteConfig } from "@/config/site";
import { WHATSAPP_PHONE_DISPLAY } from "@/lib/whatsapp";

/** One sentence for meta descriptions — Chennai + South Tamil Nadu reach. */
export const regionalServiceLine =
  "Chennai-based team; we serve customers across Tamil Nadu, including South Tamil Nadu, with WhatsApp support and delivery options confirmed per order.";

export const seoConfig = {
  siteName: siteConfig.name,
  legalName: siteConfig.legalName,
  themeColor: "#8E5132",
  themeColorAccent: "#CC9938",
  homeTitle: "Giftscornerchennai | Customised Return Gifts in Chennai",
  homeDescription:
    "Wedding, baby shower, house warming, birthday and pooja return gifts in Chennai. Personalised and bulk party favours with MOQ-friendly pricing. Customised return gifts and combo hampers for celebrations across Tamil Nadu.",
  /** Visible homepage paragraph (below hero). */
  homeIntroVisible:
    "Customised return gifts for weddings, baby showers, house warming, birthdays, and corporate events—curated in Chennai and shipped across Tamil Nadu, including South Tamil Nadu. Browse bulk-friendly MOQs, budget picks, and combo ideas on WhatsApp.",
  defaultDescription: siteConfig.description,
  locale: siteConfig.locale,
  instagramUrl: siteConfig.instagramUrl,
  instagramHandle: siteConfig.instagramHandle,
  whatsAppDisplay: WHATSAPP_PHONE_DISPLAY,
  regionalServiceLine,
  keywords: [
    "return gifts Chennai",
    "return gifts Tamil Nadu",
    "wedding return gifts",
    "baby shower return gifts",
    "house warming return gifts",
    "griha pravesh return gifts",
    "birthday return gifts",
    "pooja return gifts",
    "customised return gifts",
    "bulk return gifts",
    "return gifts under 99",
  ],
} as const;

export function allProductsSeoTitle(): string {
  return `${allProductsLabel} — return gifts in Chennai`;
}

export function allProductsSeoDescription(): string {
  return `Browse customised return gifts, baby shower favours, house warming picks, and bulk MOQ pricing. ${regionalServiceLine}`;
}

export function categoriesIndexSeoDescription(): string {
  return `Return gift categories for weddings, baby showers, house warming, birthdays, and poojas in Chennai. Combo and budget-friendly collections. ${regionalServiceLine}`;
}

export function contactSeoDescription(): string {
  return `Contact Giftscornerchennai on WhatsApp or Instagram for return gift enquiries in Chennai and across Tamil Nadu.`;
}