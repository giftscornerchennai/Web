import type { SupabaseClient } from "@supabase/supabase-js";
import type { PricingTierRow } from "@/types/database";
import { mapSupabaseError } from "@/lib/errors";

const TIER_COLUMNS =
  "id, product_id, minimum_quantity, maximum_quantity, unit_price, currency, created_at, updated_at";

export async function listPricingTiersForProductIds(
  supabase: SupabaseClient,
  productIds: string[],
): Promise<PricingTierRow[]> {
  if (productIds.length === 0) return [];
  const { data, error } = await supabase
    .from("pricing_tiers")
    .select(TIER_COLUMNS)
    .in("product_id", productIds)
    .order("minimum_quantity", { ascending: true });

  if (error) throw mapSupabaseError(error);
  return (data as PricingTierRow[]) ?? [];
}

export async function listPricingTiersForProduct(
  supabase: SupabaseClient,
  productId: string,
): Promise<PricingTierRow[]> {
  const { data, error } = await supabase
    .from("pricing_tiers")
    .select(TIER_COLUMNS)
    .eq("product_id", productId)
    .order("minimum_quantity", { ascending: true });

  if (error) throw mapSupabaseError(error);
  return (data as PricingTierRow[]) ?? [];
}

export async function insertPricingTier(
  supabase: SupabaseClient,
  row: Omit<PricingTierRow, "id" | "created_at" | "updated_at">,
): Promise<PricingTierRow> {
  const { data, error } = await supabase
    .from("pricing_tiers")
    .insert(row)
    .select(TIER_COLUMNS)
    .single();

  if (error) throw mapSupabaseError(error);
  return data as PricingTierRow;
}

export async function updatePricingTier(
  supabase: SupabaseClient,
  id: string,
  patch: Partial<
    Pick<PricingTierRow, "minimum_quantity" | "maximum_quantity" | "unit_price" | "currency">
  >,
): Promise<PricingTierRow> {
  const { data, error } = await supabase
    .from("pricing_tiers")
    .update(patch)
    .eq("id", id)
    .select(TIER_COLUMNS)
    .single();

  if (error) throw mapSupabaseError(error);
  return data as PricingTierRow;
}

export async function deletePricingTier(
  supabase: SupabaseClient,
  id: string,
): Promise<void> {
  const { error } = await supabase.from("pricing_tiers").delete().eq("id", id);
  if (error) throw mapSupabaseError(error);
}

/** Resolves unit price for a quantity from tier rows (caller supplies tiers from RLS-safe read). */
export function resolveUnitPriceForQuantity(
  tiers: PricingTierRow[],
  quantity: number,
): number | null {
  if (quantity <= 0 || tiers.length === 0) return null;

  const match = tiers.find((tier) => {
    const min = tier.minimum_quantity;
    const max = tier.maximum_quantity ?? Number.POSITIVE_INFINITY;
    return quantity >= min && quantity <= max;
  });

  return match ? Number(match.unit_price) : null;
}

export function tiersOverlapLocally(
  tiers: PricingTierRow[],
  candidate: Pick<PricingTierRow, "id" | "minimum_quantity" | "maximum_quantity">,
): boolean {
  const newMin = candidate.minimum_quantity;
  const newMax = candidate.maximum_quantity ?? Number.POSITIVE_INFINITY;
  return tiers.some((t) => {
    if (t.id === candidate.id) return false;
    const min = t.minimum_quantity;
    const max = t.maximum_quantity ?? Number.POSITIVE_INFINITY;
    return newMin <= max && min <= newMax;
  });
}