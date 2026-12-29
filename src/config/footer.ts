import { categoryHref, combosNav, shopByOccasionNav } from "@/config/shop-nav";

export type FooterNavLink = {
  label: string;
  href: string;
};

export type FooterCompanyLink =
  | { label: string; href: string; external?: boolean }
  | { label: string; comingSoon: true };

export type FooterServiceItem = {
  label: string;
  icon: "shipping" | "packing" | "custom";
};

export const footerEventCta = {
  title: "Planning a wedding, upanayanam, baby shower, or corporate event?",
  subtitle:
    "Get custom bulk pricing and curated gift catalogs instantly on WhatsApp.",
} as const;

export const footerOccasionLinks: FooterNavLink[] = shopByOccasionNav.map((item) => ({
  label: item.label,
  href: categoryHref(item.slug),
}));

export const footerComboLinks: FooterNavLink[] = combosNav.map((item) => ({
  label: item.label,
  href: categoryHref(item.slug),
}));

export const footerCompanyLinks: FooterCompanyLink[] = [
  { label: "About our story", href: "/about" },
  { label: "Contact us", href: "/contact" },
  { label: "Browse catalog", href: "/shop" },
  { label: "Bulk order FAQs", href: "/contact" },
  { label: "Privacy policy", comingSoon: true },
  { label: "Terms of service", comingSoon: true },
];

export const footerServiceStrip: FooterServiceItem[] = [
  { label: "Pan-India shipping", icon: "shipping" },
  { label: "Eco-friendly bulk packing", icon: "packing" },
  { label: "Custom engraving available", icon: "custom" },
];

export const footerLocationChip = "Based in Chennai · Pan-India delivery";

export const FOOTER_CATEGORY_PREVIEW_LIMIT = 10;

/** Tailwind-friendly WhatsApp CTA green (not in brand brown palette). */
export const footerWhatsAppGreenClass =
  "bg-[#25D366] text-white hover:bg-[#1fb855] focus-visible:outline-[#25D366]";