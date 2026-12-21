import type { SupabaseClient } from "@supabase/supabase-js";
import type { ProductImageRow } from "@/types/database";
import { DEFAULT_FOCAL } from "@/lib/images/focal-point";
import { isProductImageFocalSchemaError, mapSupabaseError } from "@/lib/errors";

const IMAGE_COLUMNS_LEGACY =
  "id, product_id, image_url, alt_text, is_primary, display_order, created_at";

const IMAGE_COLUMNS_WITH_FOCAL = `${IMAGE_COLUMNS_LEGACY}, focal_x, focal_y`;

type ProductImageInsert = Omit<ProductImageRow, "id" | "created_at">;

type ProductImagePatch = Partial<
  Pick<ProductImageRow, "alt_text" | "is_primary" | "display_order" | "focal_x" | "focal_y">
>;

function withDefaultFocal(
  row: Omit<ProductImageRow, "focal_x" | "focal_y"> &
    Partial<Pick<ProductImageRow, "focal_x" | "focal_y">>,
): ProductImageRow {
  return {
    ...row,
    focal_x: row.focal_x ?? DEFAULT_FOCAL,
    focal_y: row.focal_y ?? DEFAULT_FOCAL,
  };
}

function legacyInsertRow(row: ProductImageInsert): Omit<ProductImageInsert, "focal_x" | "focal_y"> {
  const { focal_x: _fx, focal_y: _fy, ...rest } = row;
  return rest;
}

function legacyPatch(patch: ProductImagePatch): ProductImagePatch {
  const { focal_x: _fx, focal_y: _fy, ...rest } = patch;
  return rest;
}

/** Whether `focal_x` / `focal_y` exist (migration applied + schema cache current). */
export async function productImageFocalColumnsAvailable(
  supabase: SupabaseClient,
): Promise<boolean> {
  const { error } = await supabase.from("product_images").select("focal_x").limit(1);
  if (!error) return true;
  return !isProductImageFocalSchemaError(error);
}

export async function listImagesForProduct(
  supabase: SupabaseClient,
  productId: string,
): Promise<ProductImageRow[]> {
  const { data, error } = await supabase
    .from("product_images")
    .select(IMAGE_COLUMNS_WITH_FOCAL)
    .eq("product_id", productId)
    .order("display_order", { ascending: true });

  if (!error) {
    return (data as ProductImageRow[]) ?? [];
  }

  if (isProductImageFocalSchemaError(error)) {
    const fallback = await supabase
      .from("product_images")
      .select(IMAGE_COLUMNS_LEGACY)
      .eq("product_id", productId)
      .order("display_order", { ascending: true });
    if (fallback.error) throw mapSupabaseError(fallback.error);
    return ((fallback.data ?? []) as Omit<ProductImageRow, "focal_x" | "focal_y">[]).map(
      withDefaultFocal,
    );
  }

  throw mapSupabaseError(error);
}

const PRODUCT_ID_CHUNK = 200;

function pickPrimaryImage(rows: ProductImageRow[]): ProductImageRow | undefined {
  if (rows.length === 0) return undefined;
  const primary = rows.find((r) => r.is_primary);
  return primary ?? rows[0];
}

async function loadProductImagesChunk(
  supabase: SupabaseClient,
  ids: string[],
): Promise<ProductImageRow[]> {
  async function loadChunkWithFocal(): Promise<ProductImageRow[] | "focal_unavailable"> {
    const { data, error } = await supabase
      .from("product_images")
      .select(IMAGE_COLUMNS_WITH_FOCAL)
      .in("product_id", ids)
      .order("display_order", { ascending: true });

    if (!error) {
      return ((data ?? []) as ProductImageRow[]).map((row) =>
        row.focal_x != null && row.focal_y != null ? row : withDefaultFocal(row),
      );
    }

    if (isProductImageFocalSchemaError(error)) {
      return "focal_unavailable";
    }

    throw mapSupabaseError(error);
  }

  async function loadChunkLegacy(): Promise<ProductImageRow[]> {
    const { data, error } = await supabase
      .from("product_images")
      .select(IMAGE_COLUMNS_LEGACY)
      .in("product_id", ids)
      .order("display_order", { ascending: true });
    if (error) throw mapSupabaseError(error);
    return ((data ?? []) as Omit<ProductImageRow, "focal_x" | "focal_y">[]).map(withDefaultFocal);
  }

  const withFocal = await loadChunkWithFocal();
  return withFocal === "focal_unavailable" ? loadChunkLegacy() : withFocal;
}

/** All images per product (batched), ordered by display_order. */
export async function listProductImagesForProductIds(
  supabase: SupabaseClient,
  productIds: string[],
): Promise<Map<string, ProductImageRow[]>> {
  const map = new Map<string, ProductImageRow[]>();
  if (productIds.length === 0) return map;

  const uniqueIds = [...new Set(productIds)];

  for (let i = 0; i < uniqueIds.length; i += PRODUCT_ID_CHUNK) {
    const chunk = uniqueIds.slice(i, i + PRODUCT_ID_CHUNK);
    const rows = await loadProductImagesChunk(supabase, chunk);

    for (const row of rows) {
      const list = map.get(row.product_id) ?? [];
      list.push(row);
      map.set(row.product_id, list);
    }
  }

  return map;
}

/** One query (per chunk) for list cards — primary image per product. */
export async function listPrimaryImagesForProductIds(
  supabase: SupabaseClient,
  productIds: string[],
): Promise<Map<string, ProductImageRow>> {
  const grouped = await listProductImagesForProductIds(supabase, productIds);
  const map = new Map<string, ProductImageRow>();
  for (const [productId, images] of grouped) {
    const picked = pickPrimaryImage(images);
    if (picked) map.set(productId, picked);
  }
  return map;
}

export async function insertProductImage(
  supabase: SupabaseClient,
  row: ProductImageInsert,
): Promise<ProductImageRow> {
  const withFocal = await supabase
    .from("product_images")
    .insert(row)
    .select(IMAGE_COLUMNS_WITH_FOCAL)
    .single();

  if (!withFocal.error) {
    return withFocal.data as ProductImageRow;
  }

  if (isProductImageFocalSchemaError(withFocal.error)) {
    const legacy = await supabase
      .from("product_images")
      .insert(legacyInsertRow(row))
      .select(IMAGE_COLUMNS_LEGACY)
      .single();
    if (legacy.error) throw mapSupabaseError(legacy.error);
    return withDefaultFocal(legacy.data as Omit<ProductImageRow, "focal_x" | "focal_y">);
  }

  throw mapSupabaseError(withFocal.error);
}

export async function updateProductImage(
  supabase: SupabaseClient,
  id: string,
  patch: ProductImagePatch,
): Promise<ProductImageRow> {
  const withFocal = await supabase
    .from("product_images")
    .update(patch)
    .eq("id", id)
    .select(IMAGE_COLUMNS_WITH_FOCAL)
    .single();

  if (!withFocal.error) {
    return withFocal.data as ProductImageRow;
  }

  if (isProductImageFocalSchemaError(withFocal.error)) {
    const legacy = await supabase
      .from("product_images")
      .update(legacyPatch(patch))
      .eq("id", id)
      .select(IMAGE_COLUMNS_LEGACY)
      .single();
    if (legacy.error) throw mapSupabaseError(legacy.error);
    return withDefaultFocal(legacy.data as Omit<ProductImageRow, "focal_x" | "focal_y">);
  }

  throw mapSupabaseError(withFocal.error);
}

export async function deleteProductImage(
  supabase: SupabaseClient,
  id: string,
): Promise<void> {
  const { error } = await supabase.from("product_images").delete().eq("id", id);
  if (error) throw mapSupabaseError(error);
}

export async function clearPrimaryForProduct(
  supabase: SupabaseClient,
  productId: string,
  exceptId?: string,
): Promise<void> {
  let query = supabase
    .from("product_images")
    .update({ is_primary: false })
    .eq("product_id", productId)
    .eq("is_primary", true);
  if (exceptId) query = query.neq("id", exceptId);
  const { error } = await query;
  if (error) throw mapSupabaseError(error);
}