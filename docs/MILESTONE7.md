# Milestone 7 – Shopping cart & WhatsApp checkout

## Summary

Guest shopping cart (localStorage) with server-side price/MOQ validation via Supabase anon client, `/cart` and `/checkout` flows, and prefilled wa.me enquiry messages.

## Database

No schema changes. Uses existing `products`, `pricing_tiers`, `product_images` (published + RLS as today).

## Cart storage

- Key: `giftscornerchennai.cart.v1` in `localStorage`
- Lines: `productId`, `quantity`, `customisationNotes`, `lineKey` (`productId::normalizedNotes`)
- Same product + same notes merges quantity; different notes = separate lines
- Prices are **never** stored in localStorage

## Pricing & MOQ

Reuses `resolveUnitPriceForQuantityCatalog` (tier `min`/`max` **range** semantics from M3–M5). Enforces `products.minimum_order_quantity`. Checkout blocked when quantity falls outside all tiers (if tiers exist) or below MOQ, or product unpublished/unavailable.

## API

- `POST /api/cart/validate` — body: `{ lines: [...] }`, returns `CartValidationResult` (no service role; server `createClient()` only).

## WhatsApp

- Number: `WHATSAPP_PHONE_E164` in `src/lib/whatsapp.ts` (`917397424397`)
- Message builder: `src/lib/whatsapp-order.ts`
- Customer opens wa.me manually; cart is not cleared until optional “I sent it” on `/checkout/sent`

## Analytics (optional)

`trackStorefrontEvent` pushes to `window.dataLayer` when present (`add_to_cart`, `remove_from_cart`, `view_cart`, `begin_checkout`, `whatsapp_checkout_click`).

## Key routes

| Route | Purpose |
|-------|---------|
| `/cart` | Review lines, server pricing |
| `/checkout` | Guest form + message preview |
| `/checkout/sent` | Instructions after opening WhatsApp |

## Security

- No client-trusted prices at checkout; validate endpoint re-reads DB
- No RLS changes; no order records persisted