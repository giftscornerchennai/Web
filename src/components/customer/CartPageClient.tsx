"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useCart } from "@/contexts/CartContext";
import { validateCartOnClient } from "@/lib/cart/validate-client";
import type { CartValidationResult, ValidatedCartLine } from "@/types/cart";
import { formatPrice } from "@/lib/format";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { EmptyState } from "@/components/ui/EmptyState";
import { LoadingState } from "@/components/ui/LoadingState";
import { ProductImage } from "@/components/customer/ProductImage";
import { Textarea } from "@/components/ui/Textarea";
import { trackStorefrontEvent } from "@/lib/analytics/storefront-events";
import { DeliveryInfoCard } from "@/components/customer/DeliveryInfoCard";

function LineRow({
  validated,
  onQuantity,
  onNotes,
  onRemove,
}: {
  validated: ValidatedCartLine;
  onQuantity: (qty: number) => void;
  onRemove: () => void;
  onNotes: (notes: string) => void;
}) {
  const [notes, setNotes] = useState(validated.customisationNotes);

  return (
    <li className="grid gap-4 rounded-xl border border-brand-border bg-brand-card p-4 shadow-brand-soft sm:grid-cols-[120px_1fr]">
      <div className="relative aspect-square w-full max-w-[120px] overflow-hidden rounded-lg border border-brand-border bg-brand-muted">
        <ProductImage src={validated.imageUrl} alt={validated.name} sizes="120px" />
      </div>
      <div className="min-w-0 space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <h2 className="text-lg font-semibold text-brand-text">
            {validated.missing ? (
              validated.name
            ) : (
              <Link href={`/product/${validated.slug}`} className="hover:text-brand-primary">
                {validated.name}
              </Link>
            )}
          </h2>
          <button
            type="button"
            onClick={onRemove}
            className="text-sm font-medium text-red-700 hover:underline"
          >
            Remove
          </button>
        </div>
        <dl className="text-caption grid gap-1 text-sm sm:grid-cols-2">
          <div className="flex justify-between gap-2 sm:block">
            <dt>MOQ</dt>
            <dd className="font-medium text-brand-text">{validated.minimumOrderQuantity} pcs</dd>
          </div>
          <div className="flex justify-between gap-2 sm:block">
            <dt>Unit price</dt>
            <dd className="font-medium text-brand-text">
              {validated.unitPrice != null
                ? `${formatPrice(validated.unitPrice, validated.currency)} / pc`
                : "Enquire"}
            </dd>
          </div>
          <div className="flex justify-between gap-2 sm:col-span-2 sm:block">
            <dt>Subtotal</dt>
            <dd className="font-semibold text-brand-primary">
              {validated.subtotal != null
                ? formatPrice(validated.subtotal, validated.currency)
                : "Enquire"}
            </dd>
          </div>
        </dl>
        {validated.messages.length > 0 ? (
          <ul className="space-y-1 text-sm text-amber-900" role="alert">
            {validated.messages.map((msg) => (
              <li key={msg}>{msg}</li>
            ))}
          </ul>
        ) : null}
        <div className="flex flex-wrap items-end gap-3">
          <p className="w-full text-sm font-medium text-brand-text">Quantity</p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label="Decrease quantity"
              className="h-9 w-9 rounded-lg border border-brand-border bg-brand-muted text-lg font-semibold"
              onClick={() => onQuantity(validated.quantity - 1)}
            >
              −
            </button>
            <input
              type="number"
              min={0}
              value={validated.quantity}
              onChange={(e) => onQuantity(Number(e.target.value) || 0)}
              className="w-20 rounded-lg border border-brand-border px-2 py-2 text-center text-sm"
              aria-label={`Quantity for ${validated.name}`}
            />
            <button
              type="button"
              aria-label="Increase quantity"
              className="h-9 w-9 rounded-lg border border-brand-border bg-brand-muted text-lg font-semibold"
              onClick={() => onQuantity(validated.quantity + 1)}
            >
              +
            </button>
          </div>
        </div>
        <div>
          <Textarea
            label="Customisation instructions (optional)"
            name={`notes-${validated.lineKey}`}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            onBlur={() => {
              if (notes.trim() !== validated.customisationNotes.trim()) {
                onNotes(notes);
              }
            }}
            placeholder="Names, event date, logo, colour, packaging…"
            rows={3}
          />
          {validated.allowsCustomisation ? (
            <p className="text-caption mt-1 text-xs">This product supports customisation.</p>
          ) : null}
        </div>
      </div>
    </li>
  );
}

export function CartPageClient() {
  const { lines, hydrated, updateQuantity, updateNotes, removeLine, clearCart } = useCart();
  const [validation, setValidation] = useState<CartValidationResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (lines.length === 0) {
      setValidation(null);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const result = await validateCartOnClient(lines);
      setValidation(result);
    } catch {
      setError("We could not refresh prices from the catalogue. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [lines]);

  useEffect(() => {
    if (!hydrated) return;
    trackStorefrontEvent("view_cart", { lineCount: lines.length });
  }, [hydrated, lines.length]);

  useEffect(() => {
    if (!hydrated) return;
    let active = true;
    (async () => {
      if (lines.length === 0) {
        if (active) setValidation(null);
        return;
      }
      if (active) {
        setLoading(true);
        setError(null);
      }
      try {
        const result = await validateCartOnClient(lines);
        if (active) setValidation(result);
      } catch {
        if (active) setError("We could not refresh prices from the catalogue. Please try again.");
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [hydrated, lines]);

  if (!hydrated) {
    return (
      <Container className="py-10">
        <LoadingState label="Loading cart…" />
      </Container>
    );
  }

  if (lines.length === 0) {
    return (
      <Container className="py-10">
        <EmptyState
          title="Your cart is empty"
          description="Browse our return gifts and add items at your event quantity."
          action={
            <Link href="/shop">
              <Button>Continue shopping</Button>
            </Link>
          }
        />
      </Container>
    );
  }

  const validatedByKey = new Map<string, ValidatedCartLine>();
  for (const v of validation?.lines ?? []) {
    validatedByKey.set(v.lineKey, v);
  }

  const displayLines: ValidatedCartLine[] = lines.map((l) => {
    const v = validatedByKey.get(l.lineKey);
    if (v) return v;
    return {
      lineKey: l.lineKey,
      productId: l.productId,
      slug: "",
      name: "Loading…",
      imageUrl: null,
      quantity: l.quantity,
      minimumOrderQuantity: 1,
      customisationNotes: l.customisationNotes,
      unitPrice: null,
      currency: "INR",
      subtotal: null,
      availabilityStatus: "available",
      allowsCustomisation: false,
      canCheckout: false,
      messages: [],
      missing: false,
    };
  });

  const canProceed = validation && !validation.hasBlockingIssues && !loading;

  return (
    <Container className="py-8 sm:py-10">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-display text-2xl sm:text-3xl">Shopping cart</h1>
          <p className="text-caption mt-1 text-sm">
            Prices are recalculated from the catalogue when you view this page.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="secondary" onClick={() => clearCart()}>
            Clear cart
          </Button>
          <Link href="/shop">
            <Button type="button" variant="secondary">
              Continue shopping
            </Button>
          </Link>
        </div>
      </div>

      {error ? (
        <p className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">
          {error}
        </p>
      ) : null}

      {loading && !validation ? <LoadingState label="Checking availability and pricing…" /> : null}

      <ul className="space-y-4">
        {displayLines.map((line) => (
          <LineRow
            key={line.lineKey}
            validated={line}
            onQuantity={(qty) => updateQuantity(line.lineKey, qty)}
            onNotes={(notes) => updateNotes(line.lineKey, notes)}
            onRemove={() => removeLine(line.lineKey)}
          />
        ))}
      </ul>

      {validation ? (
        <section
          aria-label="Order summary"
          className="mt-8 rounded-xl border border-brand-border bg-brand-muted/60 p-4 sm:p-6"
        >
          <h2 className="text-lg font-semibold text-brand-text">Summary</h2>
          <dl className="text-caption mt-3 space-y-2 text-sm">
            <div className="flex justify-between gap-4">
              <dt>Total pieces</dt>
              <dd className="font-medium text-brand-text">{validation.totalPieces}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt>Estimated product subtotal</dt>
              <dd className="font-semibold text-brand-primary">
                {validation.estimatedSubtotal != null
                  ? formatPrice(validation.estimatedSubtotal, validation.currency)
                  : "Enquire on WhatsApp"}
              </dd>
            </div>
            <div className="flex justify-between gap-4 text-brand-text-muted">
              <dt>Delivery</dt>
              <dd className="text-right font-medium">Applicable · see below</dd>
            </div>
          </dl>
          {validation.hasBlockingIssues ? (
            <p className="mt-3 text-sm text-amber-900" role="alert">
              Fix the items highlighted above before checkout.
            </p>
          ) : null}
          <p className="text-caption mt-2 text-xs">
            Customisation may affect final pricing — confirmed on WhatsApp.
          </p>
          <div className="mt-4">
            <DeliveryInfoCard compact />
          </div>
          <div className="mt-4 flex flex-wrap gap-3">
            {canProceed ? (
              <Link href="/checkout" onClick={() => trackStorefrontEvent("begin_checkout")}>
                <Button size="lg">Proceed to checkout</Button>
              </Link>
            ) : (
              <Button size="lg" type="button" disabled>
                Proceed to checkout
              </Button>
            )}
            <Button type="button" variant="secondary" onClick={() => void refresh()} disabled={loading}>
              Refresh prices
            </Button>
          </div>
        </section>
      ) : null}
    </Container>
  );
}