import type { Metadata } from "next";
import { seoConfig } from "@/lib/seo/config";
import { absoluteUrl, isNonLocalCanonicalOrigin } from "@/lib/seo/site-url";

type PageMetaInput = {
  title: string;
  description: string;
  pathname: string;
  /** When set, used for Open Graph / Twitter images */
  imageUrl?: string | null;
  imageAlt?: string;
  noIndex?: boolean;
  /** Use for homepage to avoid title template suffix */
  absoluteTitle?: boolean;
};

export function buildPageMetadata(input: PageMetaInput): Metadata {
  const canonical = absoluteUrl(input.pathname);
  const ogImages =
    input.imageUrl != null && input.imageUrl !== ""
      ? [{ url: input.imageUrl, alt: input.imageAlt ?? input.title }]
      : undefined;

  const title = input.absoluteTitle
    ? { absolute: input.title }
    : input.title;

  const metadata: Metadata = {
    title,
    description: input.description,
    ...(isNonLocalCanonicalOrigin() ? { alternates: { canonical } } : {}),
    openGraph: {
      title: input.title,
      description: input.description,
      url: canonical,
      siteName: seoConfig.siteName,
      locale: seoConfig.locale,
      type: "website",
      images: ogImages,
    },
    twitter: {
      card: ogImages ? "summary_large_image" : "summary",
      title: input.title,
      description: input.description,
      images: ogImages?.map((i) => i.url),
    },
  };

  if (input.noIndex) {
    metadata.robots = { index: false, follow: false };
  }

  return metadata;
}

export function buildProductMetadata(
  product: {
    name: string;
    slug: string;
    shortDescription: string | null;
    description: string | null;
    imageUrl?: string | null;
  },
): Metadata {
  const description =
    product.shortDescription?.trim() ||
    product.description?.trim().slice(0, 155) ||
    `${product.name} — customised return gift from ${seoConfig.siteName}, Chennai. Enquire for MOQ and quantity pricing.`;

  return buildPageMetadata({
    title: product.name,
    description,
    pathname: `/product/${product.slug}`,
    imageUrl: product.imageUrl,
    imageAlt: product.name,
  });
}

export function buildCategoryMetadata(category: {
  name: string;
  slug: string;
  description: string | null;
  imageUrl?: string | null;
}): Metadata {
  const description =
    category.description?.trim() ||
    `Shop ${category.name} return gifts in Chennai. Wedding, baby shower, birthday and pooja favours — personalised, customised and bulk options including budget-friendly picks.`;

  return buildPageMetadata({
    title: `${category.name} return gifts`,
    description,
    pathname: `/category/${category.slug}`,
    imageUrl: category.imageUrl,
    imageAlt: `${category.name} return gifts`,
  });
}