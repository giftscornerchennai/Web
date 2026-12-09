import type { Category } from "@/types/catalog";
import type { CategoryRow } from "@/types/database";

export function mapCategoryRow(row: CategoryRow): Category {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    description: row.description,
    imageUrl: row.image_url,
    displayOrder: row.display_order,
  };
}
