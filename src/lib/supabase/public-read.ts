import "server-only";

import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { publicEnv } from "@/lib/env";

/** Cookieless Supabase client for public catalogue reads (e.g. sitemap) without dynamic cookies. */
export function createPublicReadClient() {
  return createSupabaseClient(
    publicEnv.NEXT_PUBLIC_SUPABASE_URL,
    publicEnv.supabasePublishableKey,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
}