import { siteConfig } from "@/config/site";
import { WHATSAPP_PHONE_DISPLAY } from "@/lib/whatsapp";

export const seoConfig = {
  siteName: siteConfig.name,
  legalName: siteConfig.legalName,
  themeColor: "#8E5132",
  themeColorAccent: "#CC9938",
  homeTitle: "Giftscornerchennai | Customised Return Gifts in Chennai",
  homeDescription:
    "Wedding, baby shower, birthday and pooja return gifts in Chennai. Personalised and bulk party favours with MOQ-friendly pricing—customised return gifts for every celebration.",
  defaultDescription: siteConfig.description,
  locale: siteConfig.locale,
  instagramUrl: siteConfig.instagramUrl,
  instagramHandle: siteConfig.instagramHandle,
  whatsAppDisplay: WHATSAPP_PHONE_DISPLAY,
  keywords: [
    "return gifts Chennai",
    "wedding return gifts",
    "baby shower return gifts",
    "birthday return gifts",
    "pooja return gifts",
    "customised return gifts",
    "bulk return gifts",
  ],
} as const;