"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { isAppError } from "@/lib/errors";
import {
  adminDeleteHeroBanner,
  adminSaveHeroBanner,
  heroBannerInputSchema,
} from "@/services/admin/hero-banner.service";
import { assertImageFile, getImageKitServerConfig, uploadImageToImageKit } from "@/lib/imagekit/server";

export type ActionState = { error?: string; success?: boolean; url?: string };

const HERO_IMAGE_FOLDER = "/giftscornerchennai/hero-banners";

async function urlFromForm(
  formData: FormData,
  urlKey: string,
  fileKey: string,
): Promise<string> {
  const file = formData.get(fileKey);
  if (file instanceof File && file.size > 0) {
    if (!getImageKitServerConfig()) {
      throw new Error("ImageKit is not configured.");
    }
    assertImageFile(file);
    const uploaded = await uploadImageToImageKit(file, HERO_IMAGE_FOLDER);
    return uploaded.url;
  }
  const url = String(formData.get(urlKey) ?? "").trim();
  if (!url) throw new Error(`Image URL required (${urlKey}).`);
  return url;
}

export async function uploadHeroBannerImageAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  try {
    if (!getImageKitServerConfig()) {
      return { error: "ImageKit is not configured." };
    }
    const file = formData.get("file");
    if (!(file instanceof File) || file.size === 0) {
      return { error: "Choose an image to upload." };
    }
    assertImageFile(file);
    const uploaded = await uploadImageToImageKit(file, HERO_IMAGE_FOLDER);
    return { success: true, url: uploaded.url };
  } catch (error) {
    if (isAppError(error)) return { error: error.message };
    if (error instanceof Error) return { error: error.message };
    return { error: "Upload failed." };
  }
}

export async function saveHeroBannerAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  try {
    const id = String(formData.get("id") ?? "").trim() || undefined;
    const desktopImageUrl = await urlFromForm(formData, "desktopImageUrl", "desktopFile");
    const mobileRaw = formData.get("mobileFile");
    const hasMobileFile = mobileRaw instanceof File && mobileRaw.size > 0;
    const mobileImageUrl = hasMobileFile
      ? await urlFromForm(formData, "mobileImageUrl", "mobileFile")
      : String(formData.get("mobileImageUrl") ?? "").trim() || null;

    const destinationType = String(formData.get("destinationType") ?? "none").trim();
    const parsedDest =
      destinationType === "product" ||
      destinationType === "category" ||
      destinationType === "url" ||
      destinationType === "none"
        ? destinationType
        : "none";

    const input = heroBannerInputSchema.parse({
      name: formData.get("name"),
      title: formData.get("title"),
      subtitle: String(formData.get("subtitle") ?? "") || null,
      desktopImageUrl,
      mobileImageUrl,
      buttonText: String(formData.get("buttonText") ?? "") || null,
      destinationType: parsedDest,
      destinationValue: String(formData.get("destinationValue") ?? "") || null,
      displayOrder: formData.get("displayOrder"),
      isActive: formData.get("isActive") === "on",
    });

    await adminSaveHeroBanner(input, id);
    revalidatePath("/hero-banners");
    revalidatePath("/");
    return { success: true };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return { error: error.issues[0]?.message ?? "Invalid banner fields." };
    }
    if (isAppError(error)) return { error: error.message };
    if (error instanceof Error) return { error: error.message };
    return { error: "Could not save banner." };
  }
}

export async function deleteHeroBannerAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  try {
    const id = String(formData.get("id") ?? "");
    await adminDeleteHeroBanner(id);
    revalidatePath("/hero-banners");
    revalidatePath("/");
    return { success: true };
  } catch (error) {
    if (isAppError(error)) return { error: error.message };
    if (error instanceof Error) return { error: error.message };
    return { error: "Could not delete banner." };
  }
}