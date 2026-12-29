import { createClient, type SupabaseClient } from "@supabase/supabase-js";

function createEdgePublicClient(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim() ??
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  if (!url || !key) return null;
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

const SLUG_SEGMENT = /^\/(?:category|product)\/([^/]+)$/;

/**
 * Returns true when a catalogue detail URL references a missing or inactive resource.
 * Fail-open (false) when Supabase env is unavailable, on query errors, or on network failures
 * so the App Router can still decide.
 */
export async function isMissingCatalogueDetailPath(pathname: string): Promise<boolean> {
  const match = pathname.match(SLUG_SEGMENT);
  if (!match) return false;

  const supabase = createEdgePublicClient();
  if (!supabase) return false;

  const slug = decodeURIComponent(match[1]);
  if (!slug) return true;

  try {
    if (pathname.startsWith("/category/")) {
      const { data, error } = await supabase
        .from("categories")
        .select("id")
        .eq("slug", slug)
        .eq("is_active", true)
        .maybeSingle();
      if (error) return false;
      return !data;
    }

    const { data, error } = await supabase
      .from("products")
      .select("id")
      .eq("slug", slug)
      .eq("is_published", true)
      .maybeSingle();
    if (error) return false;
    return !data;
  } catch {
    return false;
  }
}