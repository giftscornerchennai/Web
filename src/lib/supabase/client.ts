import { createBrowserClient } from "@supabase/ssr";
import { publicEnv } from "@/lib/env";

/**
 * Browser Supabase client for Client Components (e.g. future auth forms).
 * Uses the publishable key only — never the service role key.
 */
export function createClient() {
  return createBrowserClient(
    publicEnv.NEXT_PUBLIC_SUPABASE_URL,
    publicEnv.supabasePublishableKey,
  );
}
