"use server";

import { revalidatePath } from "next/cache";
import { isAppError } from "@/lib/errors";
import { requireAdminSession } from "@/lib/auth/admin";
import { uploadImageToImageKit, getImageKitServerConfig } from "@/lib/imagekit/server";
import {
  clearPrimaryForProduct,
  deleteProductImage,
  insertProductImage,
  updateProductImage,
} from "@/repositories/product-image.repository";

export type ActionState = { error?: string; success?: boolean };

export async function uploadProductImageAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  try {
    if (!getImageKitServerConfig()) {
      return {
        error:
          "ImageKit is not configured. Add IMAGEKIT_* variables to .env.local (see docs/ADMIN.md).",
      };
    }
    const productId = String(formData.get("productId") ?? "");
    const file = formData.get("file");
    if (!(file instanceof File) || file.size === 0) {
      return { error: "Choose an image file to upload." };
    }

    const { supabase } = await requireAdminSession();
    const uploaded = await uploadImageToImageKit(file, "/giftscornerchennai/products");
    const isPrimary = formData.get("isPrimary") === "on";
    const displayOrder = Number(formData.get("displayOrder") ?? 0);
    const altText = String(formData.get("altText") ?? "") || null;

    if (isPrimary) {
      await clearPrimaryForProduct(supabase, productId);
    }

    await insertProductImage(supabase, {
      product_id: productId,
      image_url: uploaded.url,
      alt_text: altText,
      is_primary: isPrimary,
      display_order: displayOrder,
    });

    revalidatePath(`/products/${productId}/edit`);
    return { success: true };
  } catch (error) {
    if (isAppError(error)) return { error: error.message };
    if (error instanceof Error) return { error: error.message };
    return { error: "Image upload failed." };
  }
}

export async function updateProductImageAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  try {
    const id = String(formData.get("id") ?? "");
    const productId = String(formData.get("productId") ?? "");
    const isPrimary = formData.get("isPrimary") === "on";
    const displayOrder = Number(formData.get("displayOrder") ?? 0);
    const altText = String(formData.get("altText") ?? "") || null;

    const { supabase } = await requireAdminSession();
    if (isPrimary) {
      await clearPrimaryForProduct(supabase, productId, id);
    }
    await updateProductImage(supabase, id, {
      is_primary: isPrimary,
      display_order: displayOrder,
      alt_text: altText,
    });
    revalidatePath(`/products/${productId}/edit`);
    return { success: true };
  } catch (error) {
    if (isAppError(error)) return { error: error.message };
    if (error instanceof Error) return { error: error.message };
    return { error: "Could not update image." };
  }
}

export async function deleteProductImageAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  try {
    const id = String(formData.get("id") ?? "");
    const productId = String(formData.get("productId") ?? "");
    const { supabase } = await requireAdminSession();
    await deleteProductImage(supabase, id);
    revalidatePath(`/products/${productId}/edit`);
    return { success: true };
  } catch (error) {
    if (isAppError(error)) return { error: error.message };
    if (error instanceof Error) return { error: error.message };
    return { error: "Could not remove image." };
  }
}