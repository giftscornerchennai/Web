import type { SupabaseClient } from "@supabase/supabase-js";
import type { HeroBannerRow } from "@/types/database";
import { AppError, mapSupabaseError } from "@/lib/errors";

function isHeroBannersTableMissing(error: { code?: string; message?: string }): boolean {
  const msg = error.message ?? "";
  return (
    error.code === "PGRST205" ||
    error.code === "42P01" ||
    (msg.includes("hero_banners") &&
      (msg.includes("schema cache") || msg.includes("does not exist")))
  );
}

const BANNER_COLUMNS =
  "id, name, title, subtitle, desktop_image_url, mobile_image_url, button_text, destination_type, destination_value, display_order, is_active, created_at, updated_at";

export async function listAllHeroBanners(supabase: SupabaseClient): Promise<HeroBannerRow[]> {
  const { data, error } = await supabase
    .from("hero_banners")
    .select(BANNER_COLUMNS)
    .order("display_order", { ascending: true })
    .order("updated_at", { ascending: false });

  if (error) {
    if (isHeroBannersTableMissing(error)) {
      throw new AppError(
        "Hero banners table is missing. Run supabase/migrations/20260322120000_milestone6_hero_banners.sql in the Supabase SQL Editor.",
        "SCHEMA_MISSING",
        503,
      );
    }
    throw mapSupabaseError(error);
  }
  return (data as HeroBannerRow[]) ?? [];
}

export async function listActiveHeroBanners(supabase: SupabaseClient): Promise<HeroBannerRow[]> {
  const { data, error } = await supabase
    .from("hero_banners")
    .select(BANNER_COLUMNS)
    .eq("is_active", true)
    .order("display_order", { ascending: true });

  if (error) {
    if (isHeroBannersTableMissing(error)) {
      return [];
    }
    throw mapSupabaseError(error);
  }
  return (data as HeroBannerRow[]) ?? [];
}

export async function getHeroBannerById(
  supabase: SupabaseClient,
  id: string,
): Promise<HeroBannerRow | null> {
  const { data, error } = await supabase
    .from("hero_banners")
    .select(BANNER_COLUMNS)
    .eq("id", id)
    .maybeSingle();

  if (error) throw mapSupabaseError(error);
  return data as HeroBannerRow | null;
}

export async function insertHeroBanner(
  supabase: SupabaseClient,
  row: Omit<HeroBannerRow, "id" | "created_at" | "updated_at">,
): Promise<HeroBannerRow> {
  const { data, error } = await supabase
    .from("hero_banners")
    .insert(row)
    .select(BANNER_COLUMNS)
    .single();

  if (error) throw mapSupabaseError(error);
  return data as HeroBannerRow;
}

export async function updateHeroBanner(
  supabase: SupabaseClient,
  id: string,
  patch: Partial<Omit<HeroBannerRow, "id" | "created_at" | "updated_at">>,
): Promise<HeroBannerRow> {
  const { data, error } = await supabase
    .from("hero_banners")
    .update(patch)
    .eq("id", id)
    .select(BANNER_COLUMNS)
    .single();

  if (error) throw mapSupabaseError(error);
  return data as HeroBannerRow;
}

export async function deleteHeroBanner(supabase: SupabaseClient, id: string): Promise<void> {
  const { error } = await supabase.from("hero_banners").delete().eq("id", id);
  if (error) throw mapSupabaseError(error);
}