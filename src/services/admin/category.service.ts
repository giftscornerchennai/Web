import "server-only";

import { z } from "zod";
import { AppError } from "@/lib/errors";
import { requireAdminSession } from "@/lib/auth/admin";
import { allMenuNavItems, menuNavDisplayOrder } from "@/config/shop-nav";
import { slugSchema, slugifyName } from "@/lib/validation/slug";
import {
  countProductsInCategory,
  deleteCategory,
  getCategoryById,
  insertCategory,
  listAllCategories,
  updateCategory,
} from "@/repositories/category.repository";
import type { CategoryRow } from "@/types/database";

const categoryInputSchema = z.object({
  name: z.string().min(1).max(200),
  slug: slugSchema.optional(),
  description: z.string().max(5000).nullable().optional(),
  imageUrl: z.string().max(2000).nullable().optional(),
  displayOrder: z.coerce.number().int().optional(),
  isActive: z.boolean().optional(),
});

export async function adminListCategories(): Promise<CategoryRow[]> {
  const { supabase } = await requireAdminSession();
  return listAllCategories(supabase);
}

export async function adminGetCategory(id: string): Promise<CategoryRow | null> {
  z.string().uuid().parse(id);
  const { supabase } = await requireAdminSession();
  return getCategoryById(supabase, id);
}

export async function adminUpsertCategory(
  input: z.infer<typeof categoryInputSchema>,
  id?: string,
): Promise<CategoryRow> {
  const parsed = categoryInputSchema.parse(input);
  const slug = parsed.slug?.trim() || slugifyName(parsed.name);
  slugSchema.parse(slug);

  const { supabase } = await requireAdminSession();
  const imageUrl = parsed.imageUrl?.trim();
  if (imageUrl) {
    try {
      new URL(imageUrl);
    } catch {
      throw new AppError("Category image URL must be a valid https URL.", "VALIDATION", 400);
    }
  }

  const row = {
    name: parsed.name.trim(),
    slug,
    description: parsed.description ?? null,
    image_url: imageUrl || null,
    display_order: parsed.displayOrder ?? 0,
    is_active: parsed.isActive ?? true,
  };

  if (id) {
    z.string().uuid().parse(id);
    return updateCategory(supabase, id, row);
  }
  return insertCategory(supabase, row);
}

/** Create DB rows for storefront header menu slugs that do not exist yet (idempotent). */
export async function adminSeedMenuCategories(): Promise<{ created: number; skipped: number }> {
  const existing = await adminListCategories();
  const existingSlugs = new Set(existing.map((c) => c.slug));
  let created = 0;
  let skipped = 0;

  for (const item of allMenuNavItems()) {
    if (existingSlugs.has(item.slug)) {
      skipped += 1;
      continue;
    }
    await adminUpsertCategory({
      name: item.label,
      slug: item.slug,
      displayOrder: menuNavDisplayOrder[item.slug] ?? 0,
      isActive: true,
    });
    existingSlugs.add(item.slug);
    created += 1;
  }

  return { created, skipped };
}

export async function adminDeleteCategory(id: string): Promise<void> {
  z.string().uuid().parse(id);
  const { supabase } = await requireAdminSession();
  const linked = await countProductsInCategory(supabase, id);
  if (linked > 0) {
    throw new AppError(
      `Cannot delete: ${linked} product(s) still use this category. Remove links first.`,
      "CONFLICT",
      409,
    );
  }
  await deleteCategory(supabase, id);
}