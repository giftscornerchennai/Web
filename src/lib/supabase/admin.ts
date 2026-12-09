import "server-only";

import { createClient } from "@supabase/supabase-js";
import { publicEnv } from "@/lib/env";
import { getServerEnv } from "@/lib/env";

export function createAdminClient() {
  const { SUPABASE_SERVICE_ROLE_KEY, SUPABASE_SECRET_KEY } = getServerEnv();
  const secretKey = SUPABASE_SERVICE_ROLE_KEY ?? SUPABASE_SECRET_KEY;
  if (!secretKey) {
    throw new Error(
      "SUPABASE_SERVICE_ROLE_KEY or SUPABASE_SECRET_KEY is not set. Add your sb_secret_ key to .env.local for server-only admin bootstrap tasks.",
    );
  }

  return createClient(publicEnv.NEXT_PUBLIC_SUPABASE_URL, secretKey,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    },
  );
}
