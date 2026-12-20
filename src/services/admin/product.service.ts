import "server-only";

import { z } from "zod";
import { requireAdminSession } from "@/lib/auth/admin";
import { slugSchema, slugifyName } from "@/lib/validation/slug";
import {
  deleteProduct,
  getProductById,
  insertProduct,
  listAdminProducts,
  updateProduct,
  type AdminProductListOptions,
} from "@/repositories/product.repository";
import {
  listCategoriesForProduct,
  listCategoryLinksForProductIds,
  setProductCategories,
} from "@/repositories/product-category.repository";
import {
  buildProductGroups,
  type AdminProductGroup,
} from "@/lib/admin/build-product-groups";
import type { CategoryRow } from "@/types/database";
import {
  listImagesForProduct,
  productImageFocalColumnsAvailable,
} from "@/repositories/product-image.repository";
import { productMrpColumnAvailable } from "@/repositories/product.repository";
import { listPricingTiersForProduct } from "@/repositories/pricing.repository";
import type { AdminProductDetail } from "@/types/admin-product";
import type { AvailabilityStatus, ProductRow } from "@/types/database";

export type { AdminProductDetail };

const availabilitySchema = z.enum(["available", "made_to_order", "unavailable"]);

export const adminProductSchema = z.object({
  name: z.string().min(1).max(200),
  slug: slugSchema.optional(),
  sku: z.string().max(80).nullable().optional(),
  shortDescription: z.string().max(500).nullable().optional(),
  description: z.string().max(10000).nullable().optional(),
  material: z.string().max(500).nullable().optional(),
  productType: z.string().max(200).nullable().optional(),
  dimensions: z.string().max(200).nullable().optional(),
  weight: z.coerce.number().nonnegative().nullable().optional(),
  minimumOrderQuantity: z.coerce.number().int().min(1).optional(),
  allowsCustomisation: z.boolean().optional(),
  customisationDetails: z.string().max(2000).nullable().optional(),
  processingDays: z.coerce.number().int().min(0).nullable().optional(),
  availabilityStatus: availabilitySchema.optional(),
  isPublished: z.boolean().optional(),
  isFeatured: z.boolean().optional(),
  displayOrder: z.coerce.number().int().optional(),
  categoryIds: z.array(z.string().uuid()).optional(),
  mrp: z.preprocess(
    (val) => (val === "" || val === undefined || val === null ? null : val),
    z.coerce.number().positive().nullable().optional(),
  ),
});

export async function adminListProducts(
  options: AdminProductListOptions,
): Promise<ProductRow[]> {
  const { supabase } = await requireAdminSession();
  return listAdminProducts(supabase, options);
}

export type AdminProductsGroupedView = {
  products: ProductRow[];
  links: Awaited<ReturnType<typeof listCategoryLinksForProductIds>>;
  groups: AdminProductGroup[];
};

export async function adminListProductsForGroupedView(
  categories: CategoryRow[],
  options: AdminProductListOptions,
): Promise<AdminProductsGroupedView> {
  const { supabase } = await requireAdminSession();
  const products = await listAdminProducts(supabase, options);
  const links = await listCategoryLinksForProductIds(
    supabase,
    products.map((p) => p.id),
  );
  const groups = buildProductGroups(categories, products, links, {
    filterCategoryId: options.categoryId,
  });
  return { products, links, groups };
}

export { buildProductGroups };
export type { AdminProductGroup };

export async function adminGetProductDetail(id: string): Promise<AdminProductDetail | null> {
  z.string().uuid().parse(id);
  const { supabase } = await requireAdminSession();
  const product = await getProductById(supabase, id);
  if (!product) return null;
  const links = await listCategoriesForProduct(supabase, id);
  return {
    ...product,
    categoryIds: links.map((l) => l.category_id),
  };
}

export async function adminCreateProduct(
  input: z.infer<typeof adminProductSchema>,
): Promise<AdminProductDetail> {
  const parsed = adminProductSchema.parse(input);
  const slug = parsed.slug?.trim() || slugifyName(parsed.name);
  slugSchema.parse(slug);

  const { supabase } = await requireAdminSession();
  const row = mapInputToRow(parsed, slug);
  const created = await insertProduct(supabase, row);
  const categoryIds = parsed.categoryIds ?? [];
  await setProductCategories(supabase, created.id, categoryIds);
  return { ...created, categoryIds };
}

export async function adminUpdateProduct(
  id: string,
  input: z.infer<typeof adminProductSchema>,
): Promise<AdminProductDetail> {
  z.string().uuid().parse(id);
  const parsed = adminProductSchema.parse(input);
  const slug = parsed.slug?.trim() || slugifyName(parsed.name);
  slugSchema.parse(slug);

  const { supabase } = await requireAdminSession();
  const patch = mapInputToRow(parsed, slug);
  const updated = await updateProduct(supabase, id, patch);
  if (parsed.categoryIds) {
    await setProductCategories(supabase, id, parsed.categoryIds);
  }
  const links = await listCategoriesForProduct(supabase, id);
  return { ...updated, categoryIds: links.map((l) => l.category_id) };
}

export async function adminDeleteProduct(id: string): Promise<void> {
  z.string().uuid().parse(id);
  const { supabase } = await requireAdminSession();
  await deleteProduct(supabase, id);
}

export async function adminLoadProductExtras(id: string) {
  z.string().uuid().parse(id);
  const { supabase } = await requireAdminSession();
  const [images, tiers, imageFocalEnabled, mrpEnabled] = await Promise.all([
    listImagesForProduct(supabase, id),
    listPricingTiersForProduct(supabase, id),
    productImageFocalColumnsAvailable(supabase),
    productMrpColumnAvailable(supabase),
  ]);
  return { images, tiers, imageFocalEnabled, mrpEnabled };
}

function mapInputToRow(
  parsed: z.infer<typeof adminProductSchema>,
  slug: string,
): Omit<ProductRow, "id" | "created_at" | "updated_at"> {
  return {
    name: parsed.name.trim(),
    slug,
    sku: parsed.sku ?? null,
    short_description: parsed.shortDescription ?? null,
    description: parsed.description ?? null,
    material: parsed.material ?? null,
    product_type: parsed.productType ?? null,
    dimensions: parsed.dimensions ?? null,
    weight: parsed.weight ?? null,
    minimum_order_quantity: parsed.minimumOrderQuantity ?? 1,
    allows_customisation: parsed.allowsCustomisation ?? false,
    customisation_details: parsed.customisationDetails ?? null,
    processing_days: parsed.processingDays ?? null,
    availability_status: (parsed.availabilityStatus ?? "available") as AvailabilityStatus,
    is_published: parsed.isPublished ?? false,
    is_featured: parsed.isFeatured ?? false,
    display_order: parsed.displayOrder ?? 0,
    mrp: parsed.mrp ?? null,
  };
}