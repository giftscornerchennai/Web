"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { deleteProductAction, type ActionState } from "@/app/admin/actions/products";

const initial: ActionState = {};

export function ProductDeleteForm({
  productId,
  productName,
}: {
  productId: string;
  productName: string;
}) {
  const [state, action, pending] = useActionState(deleteProductAction, initial);

  return (
    <Card padding="lg" className="mt-10 border-red-200">
      <h2 className="text-base font-semibold text-brand-text">Delete product</h2>
      <p className="text-caption mt-1 text-sm">Removes images, tiers, and category links.</p>
      <form
        action={action}
        className="mt-4"
        onSubmit={(e) => {
          if (!confirm(`Delete “${productName}”? This cannot be undone.`)) e.preventDefault();
        }}
      >
        <input type="hidden" name="id" value={productId} />
        {state.error ? (
          <p className="mb-2 text-sm text-red-700" role="alert">
            {state.error}
          </p>
        ) : null}
        <Button type="submit" variant="ghost" disabled={pending} className="text-red-800">
          {pending ? "Deleting…" : "Delete product"}
        </Button>
      </form>
    </Card>
  );
}