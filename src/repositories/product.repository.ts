import type { SupabaseClient } from "@supabase/supabase-js";
import type { PostgrestError } from "@supabase/supabase-js";
import type { ProductRow } from "@/types/database";
import { isProductMrpSchemaError, mapSupabaseError } from "@/lib/errors";

const PRODUCT_COLUMNS_LEGACY =
  "id, name, slug, sku, short_description, description, material, product_type, dimensions, weight, minimum_order_quantity, allows_customisation, customisation_details, processing_days, availability_status, is_published, is_featured, display_order, created_at, updated_at";

const PRODUCT_COLUMNS_WITH_MRP = `${PRODUCT_COLUMNS_LEGACY.replace(", created_at", ", mrp, created_at")}`;

/** Full column list (includes `mrp` when migration is applied). */
export const PRODUCT_COLUMNS = PRODUCT_COLUMNS_WITH_MRP;

type DbResult = { data: unknown; error: PostgrestError | null };

function normalizeProduct(
  row: Omit<ProductRow, "mrp"> & Partial<Pick<ProductRow, "mrp">>,
): ProductRow {
  return {
    ...row,
    mrp: row.mrp != null ? Number(row.mrp) : null,
  };
}

function normalizeProductList(data: unknown): ProductRow[] {
  if (!data) return [];
  return (data as Omit<ProductRow, "mrp">[]).map((row) => normalizeProduct(row));
}

function stripMrpFromRow<T extends { mrp?: unknown }>(row: T): Omit<T, "mrp"> {
  const { mrp: _mrp, ...rest } = row;
  return rest;
}

function stripMrpFromPatch(patch: Partial<ProductRow>): Partial<ProductRow> {
  const { mrp: _mrp, ...rest } = patch;
  return rest;
}

async function withMrpSelectFallback<T>(
  run: (columns: string) => PromiseLike<DbResult>,
  map: (data: unknown) => T,
): Promise<T> {
  const withMrp = await run(PRODUCT_COLUMNS_WITH_MRP);
  if (!withMrp.error) return map(withMrp.data);

  if (isProductMrpSchemaError(withMrp.error)) {
    const legacy = await run(PRODUCT_COLUMNS_LEGACY);
    if (legacy.error) throw mapSupabaseError(legacy.error);
    return map(legacy.data);
  }

  throw mapSupabaseError(withMrp.error);
}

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
  return withMrpSelectFallback(
    async (columns) => {
      let query = supabase.from("products").select(columns).eq("is_published", true);

      if (options.featuredOnly) query = query.eq("is_featured", true);
      if (options.search?.trim()) {
        const q = options.search.trim().replace(/%/g, "");
        const pattern = `%${q}%`;
        query = query.ilike("name", pattern);
      }
      if (options.productIds !== undefined) {
        if (options.productIds.length === 0) return { data: [], error: null };
        query = query.in("id", options.productIds);
      }

      if (options.sort === "newest") {
        query = query
          .order("created_at", { ascending: false })
          .order("id", { ascending: true });
      } else {
        query = query
          .order("display_order", { ascending: true })
          .order("created_at", { ascending: false })
          .order("id", { ascending: true });
      }

      if (typeof options.limit === "number") {
        const from = options.offset ?? 0;
        query = query.range(from, from + options.limit - 1);
      }

      return query;
    },
    (data) => normalizeProductList(data),
  );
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
  let rows = await withMrpSelectFallback(
    async (columns) => {
      let query = supabase.from("products").select(columns);

      if (options.published === "published") query = query.eq("is_published", true);
      if (options.published === "draft") query = query.eq("is_published", false);
      if (options.search?.trim()) {
        const q = options.search.trim().replace(/%/g, "");
        const pattern = `%${q}%`;
        query = query.or(`name.ilike.${pattern},slug.ilike.${pattern},sku.ilike.${pattern}`);
      }

      query = query.order("updated_at", { ascending: false });
      return query;
    },
    (data) => normalizeProductList(data),
  );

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
  return withMrpSelectFallback(
    (columns) =>
      supabase
        .from("products")
        .select(columns)
        .eq("slug", slug)
        .eq("is_published", true)
        .maybeSingle(),
    (data) => (data ? normalizeProduct(data as Omit<ProductRow, "mrp">) : null),
  );
}

export async function getProductById(
  supabase: SupabaseClient,
  id: string,
): Promise<ProductRow | null> {
  return withMrpSelectFallback(
    (columns) => supabase.from("products").select(columns).eq("id", id).maybeSingle(),
    (data) => (data ? normalizeProduct(data as Omit<ProductRow, "mrp">) : null),
  );
}

export async function insertProduct(
  supabase: SupabaseClient,
  row: Omit<ProductRow, "id" | "created_at" | "updated_at">,
): Promise<ProductRow> {
  const withMrp = await supabase
    .from("products")
    .insert(row)
    .select(PRODUCT_COLUMNS_WITH_MRP)
    .single();

  if (!withMrp.error) {
    return normalizeProduct(
      withMrp.data as unknown as Omit<ProductRow, "mrp"> & Partial<Pick<ProductRow, "mrp">>,
    );
  }

  if (isProductMrpSchemaError(withMrp.error)) {
    const legacy = await supabase
      .from("products")
      .insert(stripMrpFromRow(row))
      .select(PRODUCT_COLUMNS_LEGACY)
      .single();
    if (legacy.error) throw mapSupabaseError(legacy.error);
    return normalizeProduct(legacy.data as Omit<ProductRow, "mrp">);
  }

  throw mapSupabaseError(withMrp.error);
}

export async function updateProduct(
  supabase: SupabaseClient,
  id: string,
  patch: Partial<Omit<ProductRow, "id" | "created_at" | "updated_at">>,
): Promise<ProductRow> {
  const withMrp = await supabase
    .from("products")
    .update(patch)
    .eq("id", id)
    .select(PRODUCT_COLUMNS_WITH_MRP)
    .single();

  if (!withMrp.error) {
    return normalizeProduct(
      withMrp.data as unknown as Omit<ProductRow, "mrp"> & Partial<Pick<ProductRow, "mrp">>,
    );
  }

  if (isProductMrpSchemaError(withMrp.error)) {
    const legacy = await supabase
      .from("products")
      .update(stripMrpFromPatch(patch))
      .eq("id", id)
      .select(PRODUCT_COLUMNS_LEGACY)
      .single();
    if (legacy.error) throw mapSupabaseError(legacy.error);
    return normalizeProduct(legacy.data as Omit<ProductRow, "mrp">);
  }

  throw mapSupabaseError(withMrp.error);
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

/** Whether `products.mrp` exists (migration applied + schema cache current). */
export async function productMrpColumnAvailable(supabase: SupabaseClient): Promise<boolean> {
  const { error } = await supabase.from("products").select("mrp").limit(1);
  if (!error) return true;
  return !isProductMrpSchemaError(error);
}