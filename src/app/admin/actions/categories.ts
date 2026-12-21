"use server";

import { revalidatePath } from "next/cache";
import { isAppError } from "@/lib/errors";
import {
  revalidateStorefrontCatalog,
  revalidateStorefrontCategory,
} from "@/lib/storefront/revalidate-storefront";
import {
  adminDeleteCategory,
  adminUpsertCategory,
} from "@/services/admin/category.service";

export type ActionState = { error?: string; success?: boolean };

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