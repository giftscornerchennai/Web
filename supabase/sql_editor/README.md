# Supabase SQL Editor — Milestone 3 apply order

If the **one-file** migration fails with `syntax error at or near "uuid"` on the first `CREATE TABLE`, the editor likely split a `CREATE FUNCTION` body at an inner `;` and treated `CREATE TABLE` as PL/pgSQL text. Run these **three steps** in order (copy from disk, not chat):

1. `01_milestone3_functions.sql`
2. `02_milestone3_tables.sql`
3. `03_milestone3_rls.sql`
4. `../verify_milestone3.sql`

**Smoke test** (optional): run only this in the editor:

```sql
create extension if not exists pgcrypto with schema extensions;
create table if not exists public._m3_smoke (
  id uuid not null default gen_random_uuid(),
  constraint _m3_smoke_pkey primary key (id)
);
drop table if exists public._m3_smoke;
```

If the smoke test fails, enable **pgcrypto** under Database → Extensions in the dashboard, then retry.
