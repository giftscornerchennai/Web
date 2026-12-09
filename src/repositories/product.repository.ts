import type { SupabaseClient } from "@supabase/supabase-js";
import type { ProductRow } from "@/types/database";
import { mapSupabaseError } from "@/lib/errors";

export const PRODUCT_COLUMNS =
  "id, name, slug, sku, short_description, description, material, product_type, dimensions, weight, minimum_order_quantity, allows_customisation, customisation_details, processing_days, availability_status, is_published, is_featured, display_order, created_at, updated_at";

export type StorefrontProductListOptions = {
  search?: string;
  productIds?: string[];
  featuredOnly?: boolean;
  sort?: "newest" | "display_order";
  limit?: number;
  offset?: number;
};

export type AdminProductListOptions = {
  search?: string;
  categoryId?: string;
  published?: "all" | "published" | "draft";
};

export async function listPublishedProducts(
  supabase: SupabaseClient,
): Promise<ProductRow[]> {
  return listPublishedProductsForStorefront(supabase, { sort: "display_order" });
}

export async function listPublishedProductsForStorefront(
  supabase: SupabaseClient,
  options: StorefrontProductListOptions = {},
): Promise<ProductRow[]> {
  let query = supabase.from("products").select(PRODUCT_COLUMNS).eq("is_published", true);

  if (options.featuredOnly) query = query.eq("is_featured", true);
  if (options.search?.trim()) {
    const q = options.search.trim().replace(/%/g, "");
    const pattern = `%${q}%`;
    query = query.ilike("name", pattern);
  }
  if (options.productIds !== undefined) {
    if (options.productIds.length === 0) return [];
    query = query.in("id", options.productIds);
  }

  if (options.sort === "newest") {
    query = query.order("created_at", { ascending: false });
  } else {
    query = query
      .order("display_order", { ascending: true })
      .order("created_at", { ascending: false });
  }

  if (typeof options.limit === "number") {
    const from = options.offset ?? 0;
    query = query.range(from, from + options.limit - 1);
  }

  const { data, error } = await query;
  if (error) throw mapSupabaseError(error);
  return (data as ProductRow[]) ?? [];
}

export async function countPublishedProducts(
  supabase: SupabaseClient,
  options: Pick<StorefrontProductListOptions, "search" | "productIds" | "featuredOnly"> = {},
): Promise<number> {
  let query = supabase
    .from("products")
    .select("id", { count: "exact", head: true })
    .eq("is_published", true);

  if (options.featuredOnly) query = query.eq("is_featured", true);
  if (options.search?.trim()) {
    const q = options.search.trim().replace(/%/g, "");
    query = query.ilike("name", `%${q}%`);
  }
  if (options.productIds !== undefined) {
    if (options.productIds.length === 0) return 0;
    query = query.in("id", options.productIds);
  }

  const { count, error } = await query;
  if (error) throw mapSupabaseError(error);
  return count ?? 0;
}

export async function listAdminProducts(
  supabase: SupabaseClient,
  options: AdminProductListOptions = {},
): Promise<ProductRow[]> {
  let query = supabase.from("products").select(PRODUCT_COLUMNS);

  if (options.published === "published") query = query.eq("is_published", true);
  if (options.published === "draft") query = query.eq("is_published", false);
  if (options.search?.trim()) {
    const q = options.search.trim().replace(/%/g, "");
    const pattern = `%${q}%`;
    query = query.or(`name.ilike.${pattern},slug.ilike.${pattern},sku.ilike.${pattern}`);
  }

  query = query.order("updated_at", { ascending: false });

  const { data, error } = await query;
  if (error) throw mapSupabaseError(error);
  let rows = (data as ProductRow[]) ?? [];

  if (options.categoryId) {
    const { data: links, error: linkError } = await supabase
      .from("product_categories")
      .select("product_id")
      .eq("category_id", options.categoryId);
    if (linkError) throw mapSupabaseError(linkError);
    const ids = new Set((links ?? []).map((l) => l.product_id as string));
    rows = rows.filter((r) => ids.has(r.id));
  }

  return rows;
}

export async function getPublishedProductBySlug(
  supabase: SupabaseClient,
  slug: string,
): Promise<ProductRow | null> {
  const { data, error } = await supabase
    .from("products")
    .select(PRODUCT_COLUMNS)
    .eq("slug", slug)
    .eq("is_published", true)
    .maybeSingle();

  if (error) throw mapSupabaseError(error);
  return data as ProductRow | null;
}

export async function getProductById(
  supabase: SupabaseClient,
  id: string,
): Promise<ProductRow | null> {
  const { data, error } = await supabase
    .from("products")
    .select(PRODUCT_COLUMNS)
    .eq("id", id)
    .maybeSingle();

  if (error) throw mapSupabaseError(error);
  return data as ProductRow | null;
}

export async function insertProduct(
  supabase: SupabaseClient,
  row: Omit<ProductRow, "id" | "created_at" | "updated_at">,
): Promise<ProductRow> {
  const { data, error } = await supabase
    .from("products")
    .insert(row)
    .select(PRODUCT_COLUMNS)
    .single();

  if (error) throw mapSupabaseError(error);
  return data as ProductRow;
}

export async function updateProduct(
  supabase: SupabaseClient,
  id: string,
  patch: Partial<Omit<ProductRow, "id" | "created_at" | "updated_at">>,
): Promise<ProductRow> {
  const { data, error } = await supabase
    .from("products")
    .update(patch)
    .eq("id", id)
    .select(PRODUCT_COLUMNS)
    .single();

  if (error) throw mapSupabaseError(error);
  return data as ProductRow;
}

export async function deleteProduct(
  supabase: SupabaseClient,
  id: string,
): Promise<void> {
  const { error } = await supabase.from("products").delete().eq("id", id);
  if (error) throw mapSupabaseError(error);
}

export async function countProducts(
  supabase: SupabaseClient,
  filter: "all" | "published" | "draft",
): Promise<number> {
  let query = supabase.from("products").select("id", { count: "exact", head: true });
  if (filter === "published") query = query.eq("is_published", true);
  if (filter === "draft") query = query.eq("is_published", false);
  const { count, error } = await query;
  if (error) throw mapSupabaseError(error);
  return count ?? 0;
}