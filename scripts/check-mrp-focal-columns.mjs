/**
 * Read-only check: can PostgREST select products.mrp and product_images.focal_x?
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createClient } from "@supabase/supabase-js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const envPath = path.join(root, ".env.local");

for (const line of fs.readFileSync(envPath, "utf8").split("\n")) {
  const trimmed = line.trim();
  if (!trimmed || trimmed.startsWith("#")) continue;
  const m = trimmed.match(/^([A-Za-z_][A-Za-z0-9_]*)=(.*)$/);
  if (m) process.env[m[1]] = m[2].trim();
}

const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
const key =
  process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ||
  process.env.SUPABASE_SECRET_KEY?.trim() ||
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();

const supabase = createClient(url, key);

const mrp = await supabase.from("products").select("mrp").limit(1);
const focal = await supabase.from("product_images").select("focal_x, focal_y").limit(1);

console.log("products.mrp:", mrp.error ? `MISSING — ${mrp.error.message}` : "OK");
console.log(
  "product_images.focal_*:",
  focal.error ? `MISSING — ${focal.error.message}` : "OK",
);