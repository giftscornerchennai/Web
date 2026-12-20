import type { ProductRow } from "@/types/database";

export type AdminProductDetail = ProductRow & {
  categoryIds: string[];
};