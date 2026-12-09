"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import {
  deletePricingTierAction,
  savePricingTierAction,
  type ActionState,
} from "@/app/admin/actions/pricing";
import { formatPrice } from "@/lib/format";
import type { PricingTierRow } from "@/types/database";

const initial: ActionState = {};

type PricingTiersPanelProps = {
  productId: string;
  tiers: PricingTierRow[];
};

export function PricingTiersPanel({ productId, tiers }: PricingTiersPanelProps) {
  const [state, action, pending] = useActionState(savePricingTierAction, initial);

  return (
    <Card padding="lg" className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-brand-text">Quantity pricing</h2>
        <p className="text-caption mt-1 text-sm">
          Prices are in <strong>INR per piece</strong> (e.g. 45 or 45.50), not paise. Quantities are
          whole numbers (pieces ordered). Leave maximum empty for the top tier (e.g. 100+).
        </p>
      </div>

      <ul className="space-y-2 text-sm">
        {tiers.length === 0 ? (
          <li className="text-caption">No tiers yet.</li>
        ) : (
          tiers.map((tier) => (
            <li
              key={tier.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-brand-border px-3 py-2"
            >
              <span>
                {tier.minimum_quantity}
                {tier.maximum_quantity != null ? `–${tier.maximum_quantity}` : "+"} pcs:{" "}
                {formatPrice(Number(tier.unit_price), tier.currency)} / pc
              </span>
              <TierDeleteButton id={tier.id} productId={productId} />
            </li>
          ))
        )}
      </ul>

      <form action={action} className="grid gap-3 border-t border-brand-border pt-4 sm:grid-cols-2">
        <input type="hidden" name="productId" value={productId} />
        <Input
          label="Min quantity (pieces)"
          name="minimumQuantity"
          type="number"
          min={1}
          step={1}
          placeholder="e.g. 50"
          required
        />
        <Input
          label="Max quantity (optional)"
          name="maximumQuantity"
          type="number"
          min={1}
          step={1}
          placeholder="e.g. 99 or leave empty"
        />
        <Input
          label="Unit price (₹ per piece)"
          name="unitPrice"
          type="number"
          step="0.01"
          min={0.01}
          placeholder="e.g. 120.00"
          required
        />
        <Input label="Currency" name="currency" defaultValue="INR" maxLength={3} />
        {state.error ? (
          <p className="text-sm text-red-700 sm:col-span-2" role="alert">
            {state.error}
          </p>
        ) : null}
        {state.success ? (
          <p className="text-sm text-emerald-800 sm:col-span-2">Tier saved.</p>
        ) : null}
        <div className="sm:col-span-2">
          <Button type="submit" disabled={pending}>
            {pending ? "Saving…" : "Add pricing tier"}
          </Button>
        </div>
      </form>
    </Card>
  );
}

function TierDeleteButton({ id, productId }: { id: string; productId: string }) {
  const [state, action, pending] = useActionState(deletePricingTierAction, initial);
  return (
    <form action={action}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="productId" value={productId} />
      <Button type="submit" size="sm" variant="ghost" disabled={pending}>
        Delete
      </Button>
      {state.error ? <span className="text-xs text-red-700">{state.error}</span> : null}
    </form>
  );
}