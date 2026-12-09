import type { SupabaseClient } from "@supabase/supabase-js";
import type { ProductImageRow } from "@/types/database";
import { mapSupabaseError } from "@/lib/errors";

const IMAGE_COLUMNS =
  "id, product_id, image_url, alt_text, is_primary, display_order, created_at";

export async function listImagesForProduct(
  supabase: SupabaseClient,
  productId: string,
): Promise<ProductImageRow[]> {
  const { data, error } = await supabase
    .from("product_images")
    .select(IMAGE_COLUMNS)
    .eq("product_id", productId)
    .order("display_order", { ascending: true });

  if (error) throw mapSupabaseError(error);
  return (data as ProductImageRow[]) ?? [];
}

export async function insertProductImage(
  supabase: SupabaseClient,
  row: Omit<ProductImageRow, "id" | "created_at">,
): Promise<ProductImageRow> {
  const { data, error } = await supabase
    .from("product_images")
    .insert(row)
    .select(IMAGE_COLUMNS)
    .single();

  if (error) throw mapSupabaseError(error);
  return data as ProductImageRow;
}

export async function updateProductImage(
  supabase: SupabaseClient,
  id: string,
  patch: Partial<Pick<ProductImageRow, "alt_text" | "is_primary" | "display_order">>,
): Promise<ProductImageRow> {
  const { data, error } = await supabase
    .from("product_images")
    .update(patch)
    .eq("id", id)
    .select(IMAGE_COLUMNS)
    .single();

  if (error) throw mapSupabaseError(error);
  return data as ProductImageRow;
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