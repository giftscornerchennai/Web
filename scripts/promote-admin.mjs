/**
 * Promote an existing Auth user to admin (app_metadata.role = "admin").
 * Uses SUPABASE_SERVICE_ROLE_KEY or SUPABASE_SECRET_KEY from .env.local — never commit keys.
 *
 * Usage:
 *   node scripts/promote-admin.mjs you@example.com
 *   node scripts/promote-admin.mjs --create you@example.com   # requires ADMIN_BOOTSTRAP_PASSWORD in .env.local
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createClient } from "@supabase/supabase-js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");

function loadEnvLocal() {
  const envPath = path.join(root, ".env.local");
  if (!fs.existsSync(envPath)) throw new Error(".env.local not found");
  const lines = fs.readFileSync(envPath, "utf8").split("\n");
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const m = trimmed.match(/^([A-Za-z_][A-Za-z0-9_]*)=(.*)$/);
    if (m) process.env[m[1]] = m[2].trim();
  }
}

function getServiceRoleKey() {
  const key =
    process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ||
    process.env.SUPABASE_SECRET_KEY?.trim();
  if (!key) {
    throw new Error(
      "Missing SUPABASE_SERVICE_ROLE_KEY or SUPABASE_SECRET_KEY in .env.local (Dashboard → Project Settings → API → secret key).",
    );
  }
  return key;
}

async function findUserByEmail(supabase, email) {
  let page = 1;
  const perPage = 200;
  for (;;) {
    const { data, error } = await supabase.auth.admin.listUsers({ page, perPage });
    if (error) throw error;
    const users = data?.users ?? [];
    const match = users.find((u) => u.email?.toLowerCase() === email.toLowerCase());
    if (match) return match;
    if (users.length < perPage) return null;
    page += 1;
  }
}

async function main() {
  loadEnvLocal();
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  if (!url) throw new Error("NEXT_PUBLIC_SUPABASE_URL missing in .env.local");

  const args = process.argv.slice(2);
  const create = args[0] === "--create";
  const email = (create ? args[1] : args[0])?.trim();
  if (!email) {
    console.error(
      "Usage: node scripts/promote-admin.mjs <email>\n       node scripts/promote-admin.mjs --create <email>",
    );
    process.exit(1);
  }

  const supabase = createClient(url, getServiceRoleKey(), {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  if (create) {
    const password = process.env.ADMIN_BOOTSTRAP_PASSWORD?.trim();
    if (!password || password.length < 8) {
      throw new Error(
        "Set ADMIN_BOOTSTRAP_PASSWORD in .env.local (min 8 chars) to create a new admin user.",
      );
    }
    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      app_metadata: { role: "admin" },
    });
    if (error) throw error;
    console.log(`Created admin user: ${data.user.email} (id: ${data.user.id})`);
    return;
  }

  const existing = await findUserByEmail(supabase, email);
  if (!existing) {
    throw new Error(
      `No Auth user with email ${email}. Create the user in Dashboard first, or run with --create and ADMIN_BOOTSTRAP_PASSWORD.`,
    );
  }

  const appMetadata = { ...(existing.app_metadata ?? {}), role: "admin" };
  const { data, error } = await supabase.auth.admin.updateUserById(existing.id, {
    app_metadata: appMetadata,
  });
  if (error) throw error;

  console.log(`Promoted to admin: ${data.user.email} (id: ${data.user.id})`);
  console.log("Sign out in the browser, then sign in again at http://admin.localhost:3000/login");
}

main().catch((err) => {
  console.error(err.message ?? err);
  process.exit(1);
});