# Gifts Corner Chennai

Customer-facing return-gift catalogue and admin panel for **giftscornerchennai.com**, built with Next.js (App Router), TypeScript, Tailwind CSS, and Supabase.

## Milestone 2 — Supabase connection

Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` in `.env.local` (see `.env.example`). Never commit `.env.local`.

**Test connectivity** (Auth health only — no database query):

```bash
curl -s http://localhost:3000/api/supabase/health | jq
```

Expect `"ok": true` and `"databaseQueried": false` when URL and publishable key are valid.

## Milestone 1 — brand & UI foundation

Design tokens live in [`src/app/globals.css`](src/app/globals.css) (primary `#8E5132`, secondary `#CC9938`, warm page background). Reusable primitives are under [`src/components/ui/`](src/components/ui/). Customer routes (`/`, `/products`, `/categories`, `/cart`) and admin shells are layout placeholders until **Milestone 2** connects Supabase and catalogue data.

## Architecture

- **Customer site:** `giftscornerchennai.com` (local: `http://localhost:3000`)
- **Admin site:** `admin.giftscornerchennai.com` (local: `http://admin.localhost:3000`)
- **Layers:** UI → services → repositories → Supabase (PostgreSQL + Auth + RLS)
- **Admin URLs:** The admin host serves clean paths (`/`, `/login`, `/products`). Middleware rewrites them internally to `/admin/*`.

## Prerequisites

- Node.js 20+
- A [Supabase](https://supabase.com) project

## Environment

Copy `.env.example` to `.env.local` and fill in values:

| Variable | Notes |
|----------|--------|
| `NEXT_PUBLIC_SUPABASE_URL` | Project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Safe for browser with RLS |
| `SUPABASE_SERVICE_ROLE_KEY` | **Server only** — never expose to client |
| `NEXT_PUBLIC_CUSTOMER_URL` | e.g. `http://localhost:3000` |
| `NEXT_PUBLIC_ADMIN_URL` | e.g. `http://admin.localhost:3000` |

## Milestone 3 — database foundation

Full documentation: [`docs/database.md`](docs/database.md).

On a **new** Supabase database, apply **only**:

`supabase/migrations/20260312000000_milestone3_catalog_foundation.sql`

Do **not** apply the legacy Phase 1 file `20250311000000_init_catalog.sql` on the same project (conflicting `products` / `categories` shape). After applying, run `supabase/verify_milestone3.sql` in the SQL Editor.

Admin login, product CRUD UI, and catalog listing UI are **later** milestones.

## First admin user (future auth milestone)

Phase 1 `profiles` + admin promotion is documented in the legacy migration file. Milestone 3 catalog tables do not include admin bootstrap — follow `docs/database.md` when wiring authentication.

## Supabase Auth settings

- Enable **Email** provider with password.
- **Site URL:** your production `NEXT_PUBLIC_ADMIN_URL`.
- **Redirect URLs:** include `http://admin.localhost:3000/**` and `https://admin.giftscornerchennai.com/**`.

## Development

```bash
npm install
npm run dev
```

- Shop: [http://localhost:3000](http://localhost:3000)
- Admin: [http://admin.localhost:3000](http://admin.localhost:3000)

## Deploy (Vercel)

1. Import the GitHub repository.
2. Add domains: apex, `www`, and **`admin`** subdomain.
3. Set the same environment variables as `.env.local` (production URLs for customer and admin).
4. DNS: point `admin` CNAME to Vercel.

## ImageKit (Phase 2)

Product rows include `image_path`. Configure `IMAGEKIT_*` env vars when ready; see `src/lib/imagekit/config.ts`.

## Project structure

```
src/
  app/(customer)/     # Public catalogue
  app/admin/          # Admin (internal /admin paths)
  components/         # UI, customer, admin
  config/             # Site + host helpers
  lib/                # Supabase, env, errors, ImageKit stub
  repositories/       # Supabase queries
  services/           # Business logic
  types/              # Shared TypeScript types
supabase/migrations/  # Schema + RLS
```

## Scripts

- `npm run dev` — development server
- `npm run build` — production build
- `npm run lint` — ESLint
