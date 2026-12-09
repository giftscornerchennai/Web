import "server-only";

import { AppError } from "@/lib/errors";
import { isAdminUser } from "@/lib/auth/admin-client";
import { createClient } from "@/lib/supabase/server";

export { isAdminUser };

export async function requireAdminSession() {
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    throw new AppError("Sign in required.", "UNAUTHORIZED", 401);
  }
  if (!isAdminUser(user)) {
    throw new AppError("Admin access required.", "FORBIDDEN", 403);
  }

  return { supabase, user };
}