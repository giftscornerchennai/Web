"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { isAppError } from "@/lib/errors";
import {
  adminCreateProduct,
  adminDeleteProduct,
  adminProductSchema,
  adminUpdateProduct,
} from "@/services/admin/product.service";

export type ActionState = { error?: string; success?: boolean };

function parseCategoryIds(formData: FormData): string[] {
  const raw = formData.getAll("categoryIds");
  return raw.map((v) => String(v)).filter(Boolean);
}

function productFromForm(formData: FormData) {
  return adminProductSchema.parse({
    name: String(formData.get("name") ?? ""),
    slug: String(formData.get("slug") ?? "") || undefined,
    sku: String(formData.get("sku") ?? "") || null,
    shortDescription: String(formData.get("shortDescription") ?? "") || null,
    description: String(formData.get("description") ?? "") || null,
    material: String(formData.get("material") ?? "") || null,
    productType: String(formData.get("productType") ?? "") || null,
    dimensions: String(formData.get("dimensions") ?? "") || null,
    weight: formData.get("weight"),
    minimumOrderQuantity: formData.get("minimumOrderQuantity"),
    allowsCustomisation: formData.get("allowsCustomisation") === "on",
    customisationDetails: String(formData.get("customisationDetails") ?? "") || null,
    processingDays: formData.get("processingDays"),
    availabilityStatus: String(formData.get("availabilityStatus") ?? "available"),
    isPublished: formData.get("isPublished") === "on",
    isFeatured: formData.get("isFeatured") === "on",
    displayOrder: formData.get("displayOrder"),
    categoryIds: parseCategoryIds(formData),
  });
}

export async function saveProductAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  try {
    const id = String(formData.get("id") ?? "").trim();
    const parsed = productFromForm(formData);
    if (id) {
      await adminUpdateProduct(id, parsed);
      revalidatePath("/products");
      revalidatePath(`/products/${id}/edit`);
      return { success: true };
    }
    const created = await adminCreateProduct(parsed);
    revalidatePath("/products");
    redirect(`/products/${created.id}/edit?created=1`);
  } catch (error) {
    if (isAppError(error)) return { error: error.message };
    if (error instanceof Error && error.message === "NEXT_REDIRECT") throw error;
    if (error instanceof Error) return { error: error.message };
    return { error: "Could not save product." };
  }
}

export async function deleteProductAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  try {
    const id = String(formData.get("id") ?? "");
    await adminDeleteProduct(id);
    revalidatePath("/products");
    revalidatePath("/");
    redirect("/products");
  } catch (error) {
    if (isAppError(error)) return { error: error.message };
    if (error instanceof Error && error.message === "NEXT_REDIRECT") throw error;
    if (error instanceof Error) return { error: error.message };
    return { error: "Could not delete product." };
  }
}