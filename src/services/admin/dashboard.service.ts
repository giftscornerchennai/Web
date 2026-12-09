import "server-only";

import { requireAdminSession } from "@/lib/auth/admin";
import { countProducts } from "@/repositories/product.repository";
import { listAllCategories } from "@/repositories/category.repository";

export type DashboardStats = {
  totalProducts: number;
  publishedProducts: number;
  draftProducts: number;
  totalCategories: number;
};

export async function getDashboardStats(): Promise<DashboardStats> {
  const { supabase } = await requireAdminSession();
  const [totalProducts, publishedProducts, draftProducts, categories] =
    await Promise.all([
      countProducts(supabase, "all"),
      countProducts(supabase, "published"),
      countProducts(supabase, "draft"),
      listAllCategories(supabase),
    ]);

  return {
    totalProducts,
    publishedProducts,
    draftProducts,
    totalCategories: categories.length,
  };
}