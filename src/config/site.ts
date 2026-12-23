import { adminPublicUrl } from "@/config/hosts";
import {
  WHATSAPP_PHONE_DISPLAY,
  WHATSAPP_PHONE_E164,
  buildGeneralEnquiryUrl,
} from "@/lib/whatsapp";

/** Nav, page title, and breadcrumb label for `/shop` (route path unchanged). */
export const allProductsLabel = "All products";

export const siteConfig = {
  name: "Giftscornerchennai",
  logoSrc: "/brand/logo.png",
  /** Square gift-box mark only — favicon, Apple touch, Google SERP / Organization logo */
  faviconIconSrc: "/brand/site-icon.png",
  /** Wide header lockup (icon + Giftscornerchennai wordmark). Source 704×100; scales by height. */
  headerLogoSrc: "/brand/header-logo.png",
  headerLogoWidth: 704,
  headerLogoHeight: 100,
  /** Product photo corner watermark (same lockup as header; use transparent PNG if available). */
  productWatermarkLogoSrc: "/brand/header-logo.png",
  logoMarkSrc: "/brand/logo-mark.png",
  logoAlt: "Giftscornerchennai — Gifts Corner Chennai",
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
    { href: "/shop", label: allProductsLabel },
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
