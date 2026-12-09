import type { SupabaseClient } from "@supabase/supabase-js";
import type { ProductCategoryRow } from "@/types/database";
import { mapSupabaseError } from "@/lib/errors";

export async function listCategoriesForProduct(
  supabase: SupabaseClient,
  productId: string,
): Promise<ProductCategoryRow[]> {
  const { data, error } = await supabase
    .from("product_categories")
    .select("id, product_id, category_id, created_at")
    .eq("product_id", productId);

  if (error) throw mapSupabaseError(error);
  return (data as ProductCategoryRow[]) ?? [];
}

export async function setProductCategories(
  supabase: SupabaseClient,
  productId: string,
  categoryIds: string[],
): Promise<void> {
  const { error: delError } = await supabase
    .from("product_categories")
    .delete()
    .eq("product_id", productId);
  if (delError) throw mapSupabaseError(delError);

  const unique = [...new Set(categoryIds)];
  if (unique.length === 0) return;

  const rows = unique.map((category_id) => ({
    product_id: productId,
    category_id,
  }));

  const { error } = await supabase.from("product_categories").insert(rows);
  if (error) throw mapSupabaseError(error);
}