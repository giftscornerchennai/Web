import type { AvailabilityStatus } from "@/types/database";

/** Domain models for future catalogue UI (camelCase). */

export type Category = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  imageUrl: string | null;
  displayOrder: number;
};

export type Product = {
  id: string;
  name: string;
  slug: string;
  sku: string | null;
  shortDescription: string | null;
  description: string | null;
  material: string | null;
  productType: string | null;
  dimensions: string | null;
  weight: number | null;
  minimumOrderQuantity: number;
  allowsCustomisation: boolean;
  customisationDetails: string | null;
  processingDays: number | null;
  availabilityStatus: AvailabilityStatus;
  isFeatured: boolean;
  displayOrder: number;
  mrpPerPiece: number | null;
  categoryIds?: string[];
  images?: ProductImage[];
  pricingTiers?: PricingTier[];
};

export type ProductImage = {
  id: string;
  productId: string;
  imageUrl: string;
  altText: string | null;
  isPrimary: boolean;
  displayOrder: number;
  focalX: number;
  focalY: number;
};

export type PricingTier = {
  id: string;
  productId: string;
  minimumQuantity: number;
  maximumQuantity: number | null;
  unitPrice: number;
  currency: string;
};

export type ProductCategory = {
  id: string;
  productId: string;
  categoryId: string;
};

export type ProductCardImageSlide = {
  imageUrl: string;
  focalX: number;
  focalY: number;
  altText: string | null;
};

/** Compact card/list shape for storefront grids. */
export type ProductListItem = {
  id: string;
  name: string;
  slug: string;
  shortDescription: string | null;
  imageUrl: string | null;
  imageFocalX: number;
  imageFocalY: number;
  /** All product images for card carousel (display order). */
  cardImages: ProductCardImageSlide[];
  minimumOrderQuantity: number;
  startingUnitPrice: number | null;
  mrpPerPiece: number | null;
  currency: string;
  allowsCustomisation: boolean;
  createdAt: string;
};

export type HeroBanner = {
  id: string;
  name: string;
  title: string;
  subtitle: string | null;
  desktopImageUrl: string;
  mobileImageUrl: string | null;
  buttonText: string | null;
  destinationType: "product" | "category" | "url" | "none" | null;
  destinationValue: string | null;
  displayOrder: number;
  isActive: boolean;
  updatedAt: string;
};

export type StorefrontProductPage = {
  items: ProductListItem[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  /** True when price sort ran on a large catalogue (tier sort only; see PRICE_SORT_MAX_PRODUCTS). */
  priceSortCapped?: boolean;
};
