/**
 * One-time apply: Milestone 3 migration + verify (requires DATABASE_URL in .env.local).
 * DATABASE_URL = Dashboard → Database → Connection string (URI). Never commit.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import pg from "pg";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");

function loadEnvLocal() {
  const envPath = path.join(root, ".env.local");
  if (!fs.existsSync(envPath)) throw new Error(".env.local not found");
  const lines = fs.readFileSync(envPath, "utf8").split("\n");
  for (const line of lines) {
    const m = line.match(/^([A-Za-z_][A-Za-z0-9_]*)=(.*)$/);
    if (m) process.env[m[1]] = m[2].trim();
  }
}

function expectedProjectHost() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!url) throw new Error("NEXT_PUBLIC_SUPABASE_URL missing");
  return new URL(url).hostname;
}

async function main() {
  loadEnvLocal();
  const dbUrl = process.env.DATABASE_URL;
  if (!dbUrl) {
    throw new Error(
      "DATABASE_URL missing in .env.local. Add your Supabase Database connection URI (Dashboard → Database).",
    );
  }

  const projectHost = expectedProjectHost();
  const parsed = new URL(dbUrl);
  if (!parsed.hostname.includes(projectHost.replace(".supabase.co", ""))) {
    throw new Error(
      `DATABASE_URL host (${parsed.hostname}) does not match NEXT_PUBLIC_SUPABASE_URL host (${projectHost}).`,
    );
  }

  const migrationPath = path.join(
    root,
    "supabase/migrations/20260312000000_milestone3_catalog_foundation.sql",
  );
  const verifyPath = path.join(root, "supabase/verify_milestone3.sql");
  const migrationSql = fs.readFileSync(migrationPath, "utf8");
  const verifySql = fs.readFileSync(verifyPath, "utf8");

  const client = new pg.Client({ connectionString: dbUrl });
  await client.connect();

  try {
    await client.query(migrationSql);

    await client.query(verifySql);

    const tables = await client.query(
      `select table_name from information_schema.tables
       where table_schema = 'public'
         and table_name in ('categories','products','product_categories','product_images','pricing_tiers')
       order by table_name`,
    );

    const policies = await client.query(
      `select tablename, policyname, cmd
       from pg_policies
       where schemaname = 'public'
       order by tablename, policyname`,
    );

    const rls = await client.query(
      `select c.relname as table_name, c.relrowsecurity as rls_enabled
       from pg_class c
       join pg_namespace n on n.oid = c.relnamespace
       where n.nspname = 'public'
         and c.relkind = 'r'
         and c.relname in ('categories','products','product_categories','product_images','pricing_tiers')
       order by c.relname`,
    );

    const counts = {};
    for (const row of tables.rows) {
      const t = row.table_name;
      const c = await client.query(
        `select count(*)::int as n from public."${t}"`,
      );
      counts[t] = c.rows[0].n;
    }

    console.log(
      JSON.stringify(
        {
          ok: true,
          projectHost,
          tables: tables.rows.map((r) => r.table_name),
          rowCounts: counts,
          rls: rls.rows,
          policies: policies.rows,
        },
        null,
        2,
      ),
    );
  } finally {
    await client.end();
  }
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
