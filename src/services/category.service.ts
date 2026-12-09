import { createClient } from "@/lib/supabase/server";
import { listActiveCategories } from "@/repositories/category.repository";
import { mapCategoryRow } from "@/services/mappers/category.mapper";
import type { Category } from "@/types/catalog";

export async function getActiveCategories(): Promise<Category[]> {
  const supabase = await createClient();
  const rows = await listActiveCategories(supabase);
  return rows.map(mapCategoryRow);
}

/** Admin category management is a later milestone; RLS exposes active rows to everyone. */
export async function getAllCategoriesForAdmin(): Promise<Category[]> {
  return getActiveCategories();
}
