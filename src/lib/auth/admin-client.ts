import type { User } from "@supabase/supabase-js";

/** Client/middleware-safe admin check (app_metadata only). */
export function isAdminUser(user: User | null | undefined): boolean {
  if (!user) return false;
  return user.app_metadata?.role === "admin";
}