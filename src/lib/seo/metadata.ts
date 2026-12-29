import type { Metadata } from "next";
import { categorySeoForSlug } from "@/lib/seo/category-seo";
import { collectionSeoForSlug } from "@/lib/seo/collections";
import { regionalServiceLine, seoConfig } from "@/lib/seo/config";
import {
  buildListingCanonicalPath,
  shouldNoindexListing,
  type ParsedListingParams,
} from "@/lib/seo/listing-params";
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
    `${product.name} — customised return gift from ${seoConfig.siteName}, Chennai. Wedding, baby shower, and house warming favours. Enquire for MOQ and quantity pricing.`;

  return buildPageMetadata({
    title: product.name,
    description,
    pathname: `/product/${product.slug}`,
    imageUrl: product.imageUrl,
    imageAlt: product.name,
  });
}

function defaultCategoryDescription(categoryName: string): string {
  return `Shop ${categoryName} return gifts in Chennai—wedding, baby shower, house warming, birthday, and pooja favours. Personalised, customised, and bulk MOQ options. ${regionalServiceLine}`;
}

export function categoryPageIntroFallback(category: {
  name: string;
  slug: string;
  description: string | null;
}): string {
  if (category.description?.trim()) return category.description.trim();
  const curated = categorySeoForSlug(category.slug);
  if (curated?.intro) return curated.intro;
  const planned = collectionSeoForSlug(category.slug);
  if (planned?.introFallback) return planned.introFallback;
  return `Explore ${category.name} return gifts and party favours for events in Chennai. ${regionalServiceLine}`;
}

export function categoryPageH1(category: { name: string; slug: string }): string {
  const curated = categorySeoForSlug(category.slug);
  if (curated?.h1) return curated.h1;
  const planned = collectionSeoForSlug(category.slug);
  if (planned?.metaTitle) return planned.metaTitle;
  return `${category.name} return gifts`;
}

export function buildCategoryListingMetadata(
  category: {
    name: string;
    slug: string;
    description: string | null;
    imageUrl?: string | null;
  },
  listing: ParsedListingParams,
): Metadata {
  const base = buildCategoryMetadata(category);
  return applyListingSeoToMetadata(base, `/category/${category.slug}`, listing);
}

export function buildShopListingMetadata(
  listing: ParsedListingParams,
  options: { title: string; description: string },
): Metadata {
  const base = buildPageMetadata({
    title: options.title,
    description: options.description,
    pathname: "/shop",
  });
  return applyListingSeoToMetadata(base, "/shop", listing);
}

function applyListingSeoToMetadata(
  base: Metadata,
  basePath: string,
  listing: ParsedListingParams,
): Metadata {
  const canonicalPath = buildListingCanonicalPath(basePath, listing);
  const canonical = absoluteUrl(canonicalPath);
  const noIndex = shouldNoindexListing(listing);

  const next: Metadata = {
    ...base,
    ...(isNonLocalCanonicalOrigin()
      ? {
          alternates: { canonical },
        }
      : {}),
    openGraph: base.openGraph
      ? {
          ...base.openGraph,
          url: canonical,
        }
      : base.openGraph,
  };

  if (noIndex) {
    next.robots = { index: false, follow: true };
  }

  return next;
}

export function buildCategoryMetadata(category: {
  name: string;
  slug: string;
  description: string | null;
  imageUrl?: string | null;
}): Metadata {
  const curated = categorySeoForSlug(category.slug);
  const planned = collectionSeoForSlug(category.slug);
  const title =
    curated?.metaTitle ?? planned?.metaTitle ?? `${category.name} return gifts in Chennai`;
  const description =
    category.description?.trim() ||
    curated?.metaDescription ||
    planned?.metaDescription ||
    defaultCategoryDescription(category.name);

  return buildPageMetadata({
    title,
    description,
    pathname: `/category/${category.slug}`,
    imageUrl: category.imageUrl,
    imageAlt: title,
  });
}