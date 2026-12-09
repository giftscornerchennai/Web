# Milestone 6 — Hero banner management

## Apply database migration (required)

Run in **Supabase SQL Editor** (after M4 `is_app_admin()` exists):

`supabase/migrations/20260322120000_milestone6_hero_banners.sql`

Creates `hero_banners` table, indexes, RLS:

- Public: `SELECT` where `is_active = true`
- Admin: full CRUD when `public.is_app_admin()` is true

## Admin

- Nav: **Hero Banners**
- Routes: `/hero-banners`, `/hero-banners/new`, `/hero-banners/[id]/edit` (on admin host)

## ImageKit

Same as product images: `IMAGEKIT_PUBLIC_KEY`, `IMAGEKIT_PRIVATE_KEY`, `IMAGEKIT_URL_ENDPOINT` in `.env.local`. Uploads use folder `/giftscornerchennai/hero-banners` (server-side only).

## Storefront

Homepage loads active banners sorted by `display_order`. If none, shows `HomeHeroFallback` (previous static hero).

## Destination types

| Type | `destination_value` |
|------|---------------------|
| `product` | Product slug → `/product/{slug}` |
| `category` | Category slug → `/category/{slug}` |
| `url` | Full or relative URL |
| `none` | No CTA link (Shop now still available) |