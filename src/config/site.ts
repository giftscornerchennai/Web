import { adminPublicUrl } from "@/config/hosts";
import {
  WHATSAPP_PHONE_DISPLAY,
  WHATSAPP_PHONE_E164,
  buildGeneralEnquiryUrl,
} from "@/lib/whatsapp";

export const siteConfig = {
  name: "Giftscornerchennai",
  legalName: "Gifts Corner Chennai",
  tagline: "Warm, thoughtful return gifts for every celebration.",
  description:
    "Premium return gifts and party favours in Chennai — curated with care for birthdays, weddings, and corporate events.",
  locale: "en_IN",
  phoneDisplay: WHATSAPP_PHONE_DISPLAY,
  whatsAppE164: WHATSAPP_PHONE_E164,
  instagramHandle: "@giftscorner_chennai",
  instagramUrl: "https://www.instagram.com/giftscorner_chennai/",
  whatsAppUrl: buildGeneralEnquiryUrl(),
  customerNav: [
    { href: "/", label: "Home" },
    { href: "/shop", label: "Shop" },
    { href: "/categories", label: "Categories" },
    { href: "/about", label: "About" },
    { href: "/contact", label: "Contact" },
  ] as const,
  adminNav: [
    { href: "/", label: "Dashboard" },
    { href: "/products", label: "Products" },
    { href: "/categories", label: "Categories" },
    { href: "/hero-banners", label: "Hero Banners" },
  ] as const,
  adminExternalUrl: adminPublicUrl(),
};
