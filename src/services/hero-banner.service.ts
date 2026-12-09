import { createClient } from "@/lib/supabase/server";
import { listActiveHeroBanners } from "@/repositories/hero-banner.repository";
import { mapHeroBannerRow } from "@/services/mappers/hero-banner.mapper";
import type { HeroBanner } from "@/types/catalog";

export async function getActiveHeroBanners(): Promise<HeroBanner[]> {
  const supabase = await createClient();
  const rows = await listActiveHeroBanners(supabase);
  return rows.map(mapHeroBannerRow);
}