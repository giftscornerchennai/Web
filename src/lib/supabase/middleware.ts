import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { publicEnv } from "@/lib/env";

type ResponseRef = { current: NextResponse };

/**
 * Supabase client for Next.js middleware — refreshes auth cookies on each request.
 * Pass a mutable `responseRef` so cookie writes can replace the response per Supabase docs.
 */
export function createMiddlewareClient(
  request: NextRequest,
  responseRef: ResponseRef,
) {
  return createServerClient(
    publicEnv.NEXT_PUBLIC_SUPABASE_URL,
    publicEnv.supabasePublishableKey,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => {
            request.cookies.set(name, value);
          });
          responseRef.current = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) => {
            responseRef.current.cookies.set(name, value, options);
          });
        },
      },
    },
  );
}
