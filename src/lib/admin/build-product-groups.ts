import type { CategoryRow, ProductRow } from "@/types/database";
import type { ProductCategoryLink } from "@/repositories/product-category.repository";

export type AdminProductGroup = {
  category: CategoryRow | null;
  products: ProductRow[];
};

function productSort(a: ProductRow, b: ProductRow): number {
  const byUpdated = b.updated_at.localeCompare(a.updated_at);
  if (byUpdated !== 0) return byUpdated;
  return a.name.localeCompare(b.name);
}

/**
 * Builds admin list sections: one per category (display_order), then uncategorized.
 * Products with multiple categories appear in each linked section.
 */
export function buildProductGroups(
  categories: CategoryRow[],
  products: ProductRow[],
  links: ProductCategoryLink[],
  options?: { filterCategoryId?: string },
): AdminProductGroup[] {
  const byId = new Map(products.map((p) => [p.id, p]));
  const productIds = new Set(products.map((p) => p.id));

  const linksForListed = links.filter(
    (l) => productIds.has(l.product_id),
  );

  const filterCategoryId = options?.filterCategoryId?.trim();
  const categoriesToShow = filterCategoryId
    ? categories.filter((c) => c.id === filterCategoryId)
    : categories;

  const groups: AdminProductGroup[] = [];

  for (const category of categoriesToShow) {
    const idsInGroup = new Set(
      linksForListed.filter((l) => l.category_id === category.id).map((l) => l.product_id),
    );
    const groupProducts = [...idsInGroup]
      .map((id) => byId.get(id))
      .filter((p): p is ProductRow => p != null)
      .sort(productSort);
    groups.push({ category, products: groupProducts });
  }

  if (!filterCategoryId) {
    const linkedProductIds = new Set(linksForListed.map((l) => l.product_id));
    const uncategorized = products
      .filter((p) => !linkedProductIds.has(p.id))
      .sort(productSort);
    if (uncategorized.length > 0) {
      groups.push({ category: null, products: uncategorized });
    }
  }

  return groups;
}