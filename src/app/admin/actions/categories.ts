"use server";

import { revalidatePath } from "next/cache";
import { isAppError } from "@/lib/errors";
import {
  revalidateStorefrontCatalog,
  revalidateStorefrontCategory,
} from "@/lib/storefront/revalidate-storefront";
import {
  adminDeleteCategory,
  adminSeedMenuCategories,
  adminUpsertCategory,
} from "@/services/admin/category.service";

export type ActionState = {
  error?: string;
  success?: boolean;
  message?: string;
};

function readString(formData: FormData, key: string): string {
  return String(formData.get(key) ?? "").trim();
}

export async function saveCategoryAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  try {
    const id = readString(formData, "id") || undefined;
    const isActive = formData.get("isActive") === "on" || formData.get("isActive") === "true";
    const slugInput = readString(formData, "slug");
    await adminUpsertCategory(
      {
        name: readString(formData, "name"),
        slug: slugInput || undefined,
        description: readString(formData, "description") || null,
        imageUrl: readString(formData, "imageUrl") || null,
        displayOrder: Number(formData.get("displayOrder") ?? 0),
        isActive,
      },
      id,
    );
    revalidatePath("/categories");
    revalidateStorefrontCatalog();
    if (slugInput) revalidateStorefrontCategory(slugInput);
    return { success: true };
  } catch (error) {
    if (isAppError(error)) return { error: error.message };
    if (error instanceof Error) return { error: error.message };
    return { error: "Could not save category." };
  }
}

export async function seedMenuCategoriesAction(
  _prev: ActionState,
  _formData: FormData,
): Promise<ActionState> {
  try {
    const { created, skipped } = await adminSeedMenuCategories();
    revalidatePath("/categories");
    revalidateStorefrontCatalog();
    const message =
      created > 0
        ? `Created ${created} menu categor${created === 1 ? "y" : "ies"}. ${skipped} already existed.`
        : `All ${skipped} menu categories already exist in the database.`;
    return { success: true, message };
  } catch (error) {
    if (isAppError(error)) return { error: error.message };
    if (error instanceof Error) return { error: error.message };
    return { error: "Could not create menu categories." };
  }
}

export async function deleteCategoryAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  try {
    const id = readString(formData, "id");
    await adminDeleteCategory(id);
    revalidatePath("/categories");
    revalidateStorefrontCatalog();
    return { success: true };
  } catch (error) {
    if (isAppError(error)) return { error: error.message };
    if (error instanceof Error) return { error: error.message };
    return { error: "Could not delete category." };
  }
}