import { siteConfig } from "@/config/site";
import { seoConfig } from "@/lib/seo/config";
import { absoluteUrl } from "@/lib/seo/site-url";
import type { AvailabilityStatus } from "@/types/database";

const organizationLogo = {
  "@type": "ImageObject" as const,
  url: absoluteUrl(siteConfig.faviconIconSrc),
  width: 1024,
  height: 1024,
  caption: siteConfig.logoAlt,
};

export function organizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: seoConfig.legalName,
    alternateName: seoConfig.siteName,
    description: seoConfig.homeDescription,
    url: absoluteUrl("/"),
    logo: organizationLogo,
    image: organizationLogo.url,
    sameAs: [seoConfig.instagramUrl],
    areaServed: [
      { "@type": "City", name: "Chennai" },
      { "@type": "State", name: "Tamil Nadu" },
      { "@type": "Country", name: "India" },
    ],
    contactPoint: {
      "@type": "ContactPoint",
      telephone: seoConfig.whatsAppDisplay,
      contactType: "customer service",
      availableLanguage: ["English", "Tamil"],
    },
  };
}

export function webSiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: seoConfig.siteName,
    url: absoluteUrl("/"),
    inLanguage: "en-IN",
    publisher: {
      "@type": "Organization",
      name: seoConfig.legalName,
      logo: organizationLogo,
    },
  };
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export function productJsonLd(input: {
  name: string;
  slug: string;
  description?: string | null;
  images: string[];
  sku?: string | null;
  availabilityStatus: AvailabilityStatus;
}) {
  const availability =
    input.availabilityStatus === "unavailable"
      ? "https://schema.org/OutOfStock"
      : "https://schema.org/LimitedAvailability";

  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: input.name,
    description: input.description ?? undefined,
    image: input.images.length > 0 ? input.images : undefined,
    sku: input.sku ?? undefined,
    brand: {
      "@type": "Brand",
      name: seoConfig.siteName,
    },
    offers: {
      "@type": "Offer",
      url: absoluteUrl(`/product/${input.slug}`),
      availability,
      /** Tier/MOQ pricing — no price, stock count, or fixed offer in structured data. */
    },
  };
}