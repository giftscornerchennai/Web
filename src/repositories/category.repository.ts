import type { SupabaseClient } from "@supabase/supabase-js";
import type { CategoryRow } from "@/types/database";
import { isTransientCatalogueError, mapSupabaseError } from "@/lib/errors";

const CATEGORY_COLUMNS =
  "id, name, slug, description, image_url, display_order, is_active, created_at, updated_at";

export async function getActiveCategoryBySlug(
  supabase: SupabaseClient,
  slug: string,
): Promise<CategoryRow | null> {
  const { data, error } = await supabase
    .from("categories")
    .select(CATEGORY_COLUMNS)
    .eq("slug", slug)
    .eq("is_active", true)
    .maybeSingle();

  if (error) throw mapSupabaseError(error);
  return data as CategoryRow | null;
}

export async function listProductIdsForCategory(
  supabase: SupabaseClient,
  categoryId: string,
): Promise<string[]> {
  const { data, error } = await supabase
    .from("product_categories")
    .select("product_id")
    .eq("category_id", categoryId);

  if (error) throw mapSupabaseError(error);
  return (data ?? []).map((row) => row.product_id as string);
}

export type ListActiveCategoriesOptions = {
  /** When true, network failures return [] instead of throwing (layout/footer). */
  lenient?: boolean;
};

export async function listActiveCategories(
  supabase: SupabaseClient,
  options?: ListActiveCategoriesOptions,
): Promise<CategoryRow[]> {
  try {
    const { data, error } = await supabase
      .from("categories")
      .select(CATEGORY_COLUMNS)
      .eq("is_active", true)
      .order("display_order", { ascending: true });

    if (error) {
      if (options?.lenient && isTransientCatalogueError({ message: error.message })) {
        return [];
      }
      throw mapSupabaseError(error);
    }
    return (data as CategoryRow[]) ?? [];
  } catch (error) {
    if (options?.lenient && isTransientCatalogueError(error)) {
      return [];
    }
    throw error;
  }
}

export async function listAllCategories(
  supabase: SupabaseClient,
): Promise<CategoryRow[]> {
  const { data, error } = await supabase
    .from("categories")
    .select(CATEGORY_COLUMNS)
    .order("display_order", { ascending: true });

  if (error) throw mapSupabaseError(error);
  return (data as CategoryRow[]) ?? [];
}

export async function listActiveCategoriesByIds(
  supabase: SupabaseClient,
  categoryIds: string[],
): Promise<CategoryRow[]> {
  const unique = [...new Set(categoryIds)];
  if (unique.length === 0) return [];

  const { data, error } = await supabase
    .from("categories")
    .select(CATEGORY_COLUMNS)
    .in("id", unique)
    .eq("is_active", true)
    .order("display_order", { ascending: true });

  if (error) throw mapSupabaseError(error);
  return (data as CategoryRow[]) ?? [];
}

export async function getCategoryById(
  supabase: SupabaseClient,
  id: string,
): Promise<CategoryRow | null> {
  const { data, error } = await supabase
    .from("categories")
    .select(CATEGORY_COLUMNS)
    .eq("id", id)
    .maybeSingle();

  if (error) throw mapSupabaseError(error);
  return data as CategoryRow | null;
}

export async function insertCategory(
  supabase: SupabaseClient,
  row: Omit<CategoryRow, "id" | "created_at" | "updated_at">,
): Promise<CategoryRow> {
  const { data, error } = await supabase
    .from("categories")
    .insert(row)
    .select(CATEGORY_COLUMNS)
    .single();

  if (error) throw mapSupabaseError(error);
  return data as CategoryRow;
}

export async function updateCategory(
  supabase: SupabaseClient,
  id: string,
  patch: Partial<Omit<CategoryRow, "id" | "created_at" | "updated_at">>,
): Promise<CategoryRow> {
  const { data, error } = await supabase
    .from("categories")
    .update(patch)
    .eq("id", id)
    .select(CATEGORY_COLUMNS)
    .single();

  if (error) throw mapSupabaseError(error);
  return data as CategoryRow;
}

export async function deleteCategory(
  supabase: SupabaseClient,
  id: string,
): Promise<void> {
  const { error } = await supabase.from("categories").delete().eq("id", id);
  if (error) throw mapSupabaseError(error);
}

export async function countProductsInCategory(
  supabase: SupabaseClient,
  categoryId: string,
): Promise<number> {
  const { count, error } = await supabase
    .from("product_categories")
    .select("id", { count: "exact", head: true })
    .eq("category_id", categoryId);

  if (error) throw mapSupabaseError(error);
  return count ?? 0;
}