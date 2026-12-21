"use server";

import { revalidatePath } from "next/cache";
import { revalidateStorefrontCatalog } from "@/lib/storefront/revalidate-storefront";
import { z } from "zod";
import { isAppError } from "@/lib/errors";
import { requireAdminSession } from "@/lib/auth/admin";
import {
  deletePricingTier,
  insertPricingTier,
  listPricingTiersForProduct,
  tiersOverlapLocally,
  updatePricingTier,
} from "@/repositories/pricing.repository";

export type ActionState = { error?: string; success?: boolean };

const MAX_TIER_QTY = 1_000_000;

const tierSchema = z.object({
  minimumQuantity: z.coerce
    .number()
    .int("Min quantity must be a whole number (no decimals).")
    .positive("Min quantity must be at least 1.")
    .max(
      MAX_TIER_QTY,
      `Min quantity cannot exceed ${MAX_TIER_QTY.toLocaleString("en-IN")}.`,
    ),
  maximumQuantity: z
    .union([
      z.literal("").transform(() => null),
      z.null(),
      z.coerce
        .number()
        .int("Max quantity must be a whole number (no decimals).")
        .positive("Max quantity must be at least 1.")
        .max(
          MAX_TIER_QTY,
          `Max quantity cannot exceed ${MAX_TIER_QTY.toLocaleString("en-IN")}.`,
        ),
    ])
    .optional()
    .nullable(),
  unitPrice: z.coerce
    .number()
    .positive("Unit price must be greater than 0.")
    .max(
      99_999_999.99,
      "Unit price is too large. Enter price in rupees per piece (e.g. 45 or 45.50), not paise.",
    ),
  currency: z.string().length(3).default("INR"),
});

export async function savePricingTierAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  try {
    const productId = String(formData.get("productId") ?? "");
    const tierId = String(formData.get("id") ?? "").trim() || undefined;
    const maxRaw = String(formData.get("maximumQuantity") ?? "").trim();
    const parsed = tierSchema.parse({
      minimumQuantity: formData.get("minimumQuantity"),
      maximumQuantity: maxRaw === "" ? "" : maxRaw,
      unitPrice: String(formData.get("unitPrice") ?? "")
        .trim()
        .replace(/,/g, ""),
      currency: String(formData.get("currency") ?? "INR").trim().toUpperCase(),
    });

    if (
      parsed.maximumQuantity != null &&
      parsed.maximumQuantity < parsed.minimumQuantity
    ) {
      return { error: "Maximum quantity must be greater than or equal to minimum." };
    }

    const { supabase } = await requireAdminSession();
    const existing = await listPricingTiersForProduct(supabase, productId);
    const candidate = {
      id: tierId ?? "00000000-0000-0000-0000-000000000000",
      minimum_quantity: parsed.minimumQuantity,
      maximum_quantity: parsed.maximumQuantity ?? null,
    };
    if (tiersOverlapLocally(existing, candidate)) {
      return { error: "This quantity range overlaps an existing tier for this product." };
    }

    const row = {
      product_id: productId,
      minimum_quantity: parsed.minimumQuantity,
      maximum_quantity: parsed.maximumQuantity ?? null,
      unit_price: Math.round(parsed.unitPrice * 100) / 100,
      currency: parsed.currency,
    };

    if (tierId) {
      await updatePricingTier(supabase, tierId, {
        minimum_quantity: row.minimum_quantity,
        maximum_quantity: row.maximum_quantity,
        unit_price: row.unit_price,
        currency: row.currency,
      });
    } else {
      await insertPricingTier(supabase, row);
    }

    revalidatePath(`/products/${productId}/edit`);
    revalidateStorefrontCatalog();
    return { success: true };
  } catch (error) {
    if (error instanceof z.ZodError) {
      const first = error.issues[0];
      return { error: first?.message ?? "Check quantity and price values." };
    }
    if (isAppError(error)) {
      const msg = error.message;
      if (msg.toLowerCase().includes("integer out of range")) {
        return {
          error:
            "Database pricing trigger is outdated. In Supabase SQL Editor, run the full file supabase/migrations/20260321120000_fix_pricing_tier_range_trigger.sql (copy from your project), click Run, then retry.",
        };
      }
      if (msg.includes("overlaps")) {
        return { error: msg };
      }
      return { error: msg };
    }
    if (error instanceof Error) return { error: error.message };
    return { error: "Could not save pricing tier." };
  }
}

export async function deletePricingTierAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  try {
    const id = String(formData.get("id") ?? "");
    const productId = String(formData.get("productId") ?? "");
    const { supabase } = await requireAdminSession();
    await deletePricingTier(supabase, id);
    revalidatePath(`/products/${productId}/edit`);
    revalidateStorefrontCatalog();
    return { success: true };
  } catch (error) {
    if (isAppError(error)) return { error: error.message };
    if (error instanceof Error) return { error: error.message };
    return { error: "Could not delete tier." };
  }
}