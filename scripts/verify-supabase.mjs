/**
 * Checks Supabase URL, DNS, and Auth health using .env.local (no DB writes).
 * Usage: node scripts/verify-supabase.mjs
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { lookup } from "node:dns/promises";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const envPath = path.join(root, ".env.local");

if (!fs.existsSync(envPath)) {
  console.error("Missing .env.local");
  process.exit(1);
}

for (const line of fs.readFileSync(envPath, "utf8").split("\n")) {
  const trimmed = line.trim();
  if (!trimmed || trimmed.startsWith("#")) continue;
  const m = trimmed.match(/^([A-Za-z_][A-Za-z0-9_]*)=(.*)$/);
  if (m) process.env[m[1]] = m[2].trim();
}

const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();

if (!url || !key) {
  console.error("Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY in .env.local");
  process.exit(1);
}

let host;
try {
  host = new URL(url).hostname;
} catch {
  console.error("Invalid NEXT_PUBLIC_SUPABASE_URL:", url);
  process.exit(1);
}

console.log("Project host:", host);

try {
  const records = await lookup(host);
  console.log("DNS:", records.address);
} catch (error) {
  console.error("DNS FAILED for", host);
  console.error(error.message);
  console.error(
    "\nFix: Supabase Dashboard → Project Settings → API → copy Project URL into NEXT_PUBLIC_SUPABASE_URL.",
  );
  console.error("If the project was paused or deleted, restore it or create a new project and re-run migrations.");
  process.exit(1);
}

try {
  const res = await fetch(`${url.replace(/\/$/, "")}/auth/v1/health`, {
    headers: { apikey: key },
  });
  const body = await res.text();
  console.log("Auth health:", res.status, body.slice(0, 120));
  if (!res.ok) process.exit(1);
} catch (error) {
  console.error("Auth health request failed:", error.message);
  process.exit(1);
}

console.log("\nSupabase Auth is reachable. If admin login still fails:");
console.log("1. Run supabase/sql_editor/repair_admin_portal.sql in the SQL Editor");
console.log("2. Ensure your user has app_metadata: { \"role\": \"admin\" }");
console.log("3. npm run admin:promote -- your@email.com (with secret key in .env.local)");