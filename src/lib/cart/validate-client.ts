import type { CartStoredLine } from "@/lib/cart/types";
import type { CartValidationResult } from "@/types/cart";

export async function validateCartOnClient(
  lines: CartStoredLine[],
): Promise<CartValidationResult> {
  const res = await fetch("/api/cart/validate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      lines: lines.map((l) => ({
        lineKey: l.lineKey,
        productId: l.productId,
        quantity: l.quantity,
        customisationNotes: l.customisationNotes,
      })),
    }),
  });
  if (!res.ok) {
    throw new Error("Could not validate cart");
  }
  return res.json() as Promise<CartValidationResult>;
}