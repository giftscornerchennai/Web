/** Row shapes matching Milestone 3 Supabase schema (snake_case). */

export type AvailabilityStatus = "available" | "made_to_order" | "unavailable";

export type CategoryRow = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  image_url: string | null;
  display_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

export type ProductRow = {
  id: string;
  name: string;
  slug: string;
  sku: string | null;
  short_description: string | null;
  description: string | null;
  material: string | null;
  product_type: string | null;
  dimensions: string | null;
  weight: number | null;
  minimum_order_quantity: number;
  allows_customisation: boolean;
  customisation_details: string | null;
  processing_days: number | null;
  availability_status: AvailabilityStatus;
  is_published: boolean;
  is_featured: boolean;
  display_order: number;
  mrp: number | null;
  created_at: string;
  updated_at: string;
};

export type ProductCategoryRow = {
  id: string;
  product_id: string;
  category_id: string;
  created_at: string;
};

export type ProductImageRow = {
  id: string;
  product_id: string;
  image_url: string;
  alt_text: string | null;
  is_primary: boolean;
  display_order: number;
  focal_x: number;
  focal_y: number;
  created_at: string;
};

export type HeroBannerDestinationType = "product" | "category" | "url" | "none";

export type HeroBannerRow = {
  id: string;
  name: string;
  title: string;
  subtitle: string | null;
  desktop_image_url: string;
  mobile_image_url: string | null;
  button_text: string | null;
  destination_type: HeroBannerDestinationType | null;
  destination_value: string | null;
  display_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

export type PricingTierRow = {
  id: string;
  product_id: string;
  minimum_quantity: number;
  maximum_quantity: number | null;
  unit_price: number;
  currency: string;
  created_at: string;
  updated_at: string;
};
