import type { SupabaseClient } from "@supabase/supabase-js";
import type { ProductCategoryRow } from "@/types/database";
import { mapSupabaseError } from "@/lib/errors";

const LINK_COLUMNS = "product_id, category_id";

const PRODUCT_ID_CHUNK = 200;

export type ProductCategoryLink = Pick<ProductCategoryRow, "product_id" | "category_id">;

export async function listCategoryLinksForProductIds(
  supabase: SupabaseClient,
  productIds: string[],
): Promise<ProductCategoryLink[]> {
  if (productIds.length === 0) return [];

  const out: ProductCategoryLink[] = [];
  for (let i = 0; i < productIds.length; i += PRODUCT_ID_CHUNK) {
    const chunk = productIds.slice(i, i + PRODUCT_ID_CHUNK);
    const { data, error } = await supabase
      .from("product_categories")
      .select(LINK_COLUMNS)
      .in("product_id", chunk);

    if (error) throw mapSupabaseError(error);
    if (data?.length) out.push(...(data as ProductCategoryLink[]));
  }
  return out;
}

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