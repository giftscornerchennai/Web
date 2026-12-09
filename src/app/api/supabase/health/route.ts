import { NextResponse } from "next/server";
import { publicEnv } from "@/lib/env";
import { createPublicReadClient } from "@/lib/supabase/public-read";

export const dynamic = "force-dynamic";

type HealthResponse = {
  ok: boolean;
  checks: {
    projectHost: string;
    authServiceReachable: boolean;
    authServiceName: string | null;
    databaseQueried: boolean;
    databaseConnectionVerified: boolean;
    databaseError: string | null;
  };
  message: string;
};

/**
 * Diagnostic: Auth health plus a lightweight public read against Postgres.
 */
export async function GET(): Promise<NextResponse<HealthResponse>> {
  const baseUrl = publicEnv.NEXT_PUBLIC_SUPABASE_URL.replace(/\/$/, "");
  const projectHost = new URL(baseUrl).host;
  const healthUrl = `${baseUrl}/auth/v1/health`;

  let authServiceReachable = false;
  let authServiceName: string | null = null;

  try {
    const response = await fetch(healthUrl, {
      method: "GET",
      headers: { apikey: publicEnv.supabasePublishableKey },
      cache: "no-store",
    });
    authServiceReachable = response.ok;
    if (authServiceReachable) {
      try {
        const body: unknown = await response.json();
        if (
          body &&
          typeof body === "object" &&
          "name" in body &&
          typeof (body as { name: unknown }).name === "string"
        ) {
          authServiceName = (body as { name: string }).name;
        }
      } catch {
        authServiceName = "reachable";
      }
    }
  } catch {
    authServiceReachable = false;
  }

  let databaseQueried = false;
  let databaseConnectionVerified = false;
  let databaseError: string | null = null;

  if (authServiceReachable) {
    databaseQueried = true;
    try {
      const supabase = createPublicReadClient();
      const { error } = await supabase
        .from("categories")
        .select("id", { count: "exact", head: true });
      if (error) {
        databaseError = error.message ?? "Query failed";
      } else {
        databaseConnectionVerified = true;
      }
    } catch (error) {
      databaseError = error instanceof Error ? error.message : "Network error";
    }
  }

  const ok = authServiceReachable && databaseConnectionVerified;

  const message = !authServiceReachable
    ? "Supabase Auth health check failed. Verify NEXT_PUBLIC_SUPABASE_URL and publishable key in .env.local."
    : !databaseConnectionVerified
      ? `Auth is up but the database read failed${databaseError ? `: ${databaseError}` : "."}`
      : "Supabase Auth and a public categories read succeeded.";

  const payload: HealthResponse = {
    ok,
    checks: {
      projectHost,
      authServiceReachable,
      authServiceName,
      databaseQueried,
      databaseConnectionVerified,
      databaseError,
    },
    message,
  };

  return NextResponse.json(payload, { status: ok ? 200 : 503 });
}