import "server-only";

import { z } from "zod";
import { requireAdminSession } from "@/lib/auth/admin";
import {
  deleteHeroBanner,
  getHeroBannerById,
  insertHeroBanner,
  listAllHeroBanners,
  updateHeroBanner,
} from "@/repositories/hero-banner.repository";
import type { HeroBannerRow } from "@/types/database";

const destinationSchema = z.enum(["product", "category", "url", "none"]).optional();

export const heroBannerInputSchema = z.object({
  name: z.string().min(1).max(200),
  title: z.string().min(1).max(300),
  subtitle: z.string().max(500).nullable().optional(),
  desktopImageUrl: z.string().url().min(1),
  mobileImageUrl: z.string().url().nullable().optional(),
  buttonText: z.string().max(120).nullable().optional(),
  destinationType: destinationSchema,
  destinationValue: z.string().max(500).nullable().optional(),
  displayOrder: z.coerce.number().int().optional(),
  isActive: z.boolean().optional(),
});

export async function adminListHeroBanners(): Promise<HeroBannerRow[]> {
  const { supabase } = await requireAdminSession();
  return listAllHeroBanners(supabase);
}

export async function adminGetHeroBanner(id: string): Promise<HeroBannerRow | null> {
  z.string().uuid().parse(id);
  const { supabase } = await requireAdminSession();
  return getHeroBannerById(supabase, id);
}

export async function adminSaveHeroBanner(
  input: z.infer<typeof heroBannerInputSchema>,
  id?: string,
): Promise<HeroBannerRow> {
  const parsed = heroBannerInputSchema.parse(input);
  const destType = parsed.destinationType ?? "none";
  const destValue =
    destType === "none" ? null : (parsed.destinationValue?.trim() || null);

  if ((destType === "product" || destType === "category" || destType === "url") && !destValue) {
    throw new Error("Destination value is required for the selected destination type.");
  }

  const row = {
    name: parsed.name.trim(),
    title: parsed.title.trim(),
    subtitle: parsed.subtitle?.trim() || null,
    desktop_image_url: parsed.desktopImageUrl.trim(),
    mobile_image_url: parsed.mobileImageUrl?.trim() || null,
    button_text: parsed.buttonText?.trim() || null,
    destination_type: destType,
    destination_value: destValue,
    display_order: parsed.displayOrder ?? 0,
    is_active: parsed.isActive ?? true,
  };

  const { supabase } = await requireAdminSession();
  if (id) {
    return updateHeroBanner(supabase, id, row);
  }
  return insertHeroBanner(supabase, row);
}

export async function adminDeleteHeroBanner(id: string): Promise<void> {
  z.string().uuid().parse(id);
  const { supabase } = await requireAdminSession();
  await deleteHeroBanner(supabase, id);
}