import type { HeroBanner } from "@/types/catalog";

export function resolveHeroBannerHref(banner: HeroBanner): string | null {
  const type = banner.destinationType ?? "none";
  const value = banner.destinationValue?.trim() ?? "";

  switch (type) {
    case "product":
      return value ? `/product/${value}` : null;
    case "category":
      return value ? `/category/${value}` : null;
    case "url":
      if (!value) return null;
      if (value.startsWith("http://") || value.startsWith("https://")) return value;
      if (value.startsWith("/")) return value;
      return `https://${value}`;
    case "none":
    default:
      return null;
  }
}