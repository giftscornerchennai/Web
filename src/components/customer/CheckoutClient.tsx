"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCart } from "@/contexts/CartContext";
import { validateCartOnClient } from "@/lib/cart/validate-client";
import type { CartValidationResult } from "@/types/cart";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { LoadingState } from "@/components/ui/LoadingState";
import {
  customerFromCheckoutForm,
  emptyCheckoutForm,
  type CheckoutFormState,
} from "@/lib/checkout/checkout-form";
import { CHECKOUT_EVENT_TYPES, CHECKOUT_DRAFT_STORAGE_KEY } from "@/lib/checkout/constants";
import {
  buildOrderEnquiryMessage,
  buildOrderEnquiryUrl,
  isMessageLikelyTooLong,
} from "@/lib/whatsapp-order";
import { formatPrice } from "@/lib/format";
import { trackStorefrontEvent } from "@/lib/analytics/storefront-events";
import { cn } from "@/lib/cn";

type FormState = CheckoutFormState;

type FormErrors = Partial<Record<keyof FormState, string>>;

function WhatsAppIcon() {
  return (
    <svg aria-hidden width="20" height="20" viewBox="0 0 24 24" fill="currentColor" className="shrink-0">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
    </svg>
  );
}

function validateForm(form: FormState): FormErrors {
  const errors: FormErrors = {};
  if (!form.eventType) errors.eventType = "Select an event type.";
  if (!form.eventDate.trim()) errors.eventDate = "Event date is required.";
  if (!form.deliveryLocation.trim()) {
    errors.deliveryLocation = "Delivery location is required.";
  } else if (form.deliveryLocation.trim().length < 3) {
    errors.deliveryLocation = "Enter city or pincode, e.g. Chennai 600040.";
  }
  return errors;
}

export function CheckoutClient() {
  const router = useRouter();
  const { lines, hydrated } = useCart();
  const [validation, setValidation] = useState<CartValidationResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState<FormState>(() => emptyCheckoutForm());
  const [errors, setErrors] = useState<FormErrors>({});

  useEffect(() => {
    if (!hydrated) return;
    if (lines.length === 0) {
      router.replace("/cart");
      return;
    }
    let active = true;
    (async () => {
      setLoading(true);
      try {
        const result = await validateCartOnClient(lines);
        if (active) setValidation(result);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [hydrated, lines, router]);

  const preview = useMemo(() => {
    if (!validation || validation.hasBlockingIssues) return "";
    return buildOrderEnquiryMessage({
      customer: customerFromCheckoutForm(form, { previewPending: true }),
      lines: validation.lines,
      totalPieces: validation.totalPieces,
      estimatedSubtotal: validation.estimatedSubtotal,
      currency: validation.currency,
    });
  }, [form, validation]);

  function setField<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  }

  function openWhatsApp() {
    const nextErrors = validateForm(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    if (!validation || validation.hasBlockingIssues) return;

    const customer = customerFromCheckoutForm(form);

    const url = buildOrderEnquiryUrl({
      customer,
      lines: validation.lines,
      totalPieces: validation.totalPieces,
      estimatedSubtotal: validation.estimatedSubtotal,
      currency: validation.currency,
    });

    trackStorefrontEvent("whatsapp_checkout_click");

    try {
      sessionStorage.setItem(CHECKOUT_DRAFT_STORAGE_KEY, JSON.stringify({ form, at: Date.now() }));
    } catch {
      /* ignore */
    }

    window.open(url, "_blank", "noopener,noreferrer");
    router.push("/checkout/sent");
  }

  if (!hydrated || loading) {
    return (
      <Container className="py-10">
        <LoadingState label="Preparing checkout…" />
      </Container>
    );
  }

  if (!validation) {
    return (
      <Container className="py-10">
        <p className="text-sm text-red-800">Could not validate your cart.</p>
        <Link href="/cart" className="mt-4 inline-block text-brand-primary underline">
          Back to cart
        </Link>
      </Container>
    );
  }

  if (validation.hasBlockingIssues) {
    return (
      <Container className="py-10">
        <h1 className="text-2xl font-semibold">Checkout</h1>
        <p className="mt-2 text-sm text-amber-900">
          Some items need attention before you can send a WhatsApp enquiry.
        </p>
        <Link href="/cart" className="mt-4 inline-block">
          <Button>Review cart</Button>
        </Link>
      </Container>
    );
  }

  const longMessage = isMessageLikelyTooLong(preview);

  const subtotalLabel =
    validation.estimatedSubtotal != null
      ? formatPrice(validation.estimatedSubtotal, validation.currency)
      : "Enquire";

  return (
    <Container className="max-w-6xl py-8 sm:py-10">
      <header className="max-w-2xl">
        <h1 className="text-display text-2xl sm:text-3xl">Guest checkout</h1>
        <p className="text-caption mt-2 text-sm leading-relaxed">
          No login required. Review your details, then send enquiry. We use your information only to
          respond to this enquiry.
        </p>
      </header>

      <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1fr)_min(100%,20rem)] xl:grid-cols-[minmax(0,1fr)_22rem] xl:gap-10 lg:items-start">
        <div className="flex min-w-0 flex-col gap-6">
          <details className="group/order-summary w-full rounded-xl border border-brand-border bg-brand-card shadow-brand-soft">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 p-5 marker:content-none [&::-webkit-details-marker]:hidden motion-safe:transition-colors [@media(hover:hover)_and_(pointer:fine)]:hover:bg-brand-muted/30">
              <span className="text-lg font-semibold text-brand-text">Order summary</span>
              <span className="flex min-w-0 items-center gap-2">
                <span className="text-caption truncate text-sm group-open/order-summary:hidden">
                  {validation.lines.length === 1
                    ? `${validation.lines[0]!.quantity} pcs — ${subtotalLabel}`
                    : `${validation.totalPieces} pcs — ${subtotalLabel}`}
                </span>
                <span
                  className="shrink-0 text-lg font-normal text-brand-primary motion-safe:transition-transform group-open/order-summary:rotate-45"
                  aria-hidden
                >
                  +
                </span>
              </span>
            </summary>
            <div className="border-t border-brand-border px-5 pb-5 pt-4">
              <ul className="space-y-3 text-sm">
                {validation.lines.map((line) => (
                  <li
                    key={line.lineKey}
                    className="border-b border-brand-border/80 pb-3 last:border-0"
                  >
                    <p className="font-medium text-brand-text">{line.name}</p>
                    <p className="text-caption mt-0.5">
                      {line.quantity} pcs
                      {line.subtotal != null
                        ? ` — ${formatPrice(line.subtotal, line.currency)}`
                        : " — Price on enquiry"}
                    </p>
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-sm text-brand-text">
                Estimated subtotal:{" "}
                <strong className="font-semibold">{subtotalLabel}</strong>
              </p>
              <p className="mt-4 rounded-lg bg-brand-muted/90 px-3 py-2.5 text-xs leading-relaxed text-brand-text">
                <span className="font-semibold">Delivery:</span> Porter (within Chennai) or courier
                (outside Chennai) — confirmed on WhatsApp.
              </p>
            </div>
          </details>

          <form
            className="min-w-0 space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              openWhatsApp();
            }}
            noValidate
          >
          <Input
            label="Your name"
            name="name"
            autoComplete="name"
            value={form.name}
            onChange={(e) => setField("name", e.target.value)}
            error={errors.name}
          />
          <div className="flex flex-col gap-1.5">
            <label htmlFor="eventType" className="text-sm font-medium text-brand-text">
              Event type *
            </label>
            <select
              id="eventType"
              name="eventType"
              value={form.eventType}
              onChange={(e) => setField("eventType", e.target.value)}
              className="w-full rounded-lg border border-brand-border bg-brand-card px-3 py-2.5 text-sm shadow-brand-soft"
            >
              {CHECKOUT_EVENT_TYPES.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
            {errors.eventType ? (
              <p className="text-sm text-red-700" role="alert">
                {errors.eventType}
              </p>
            ) : null}
          </div>
          <Input
            label="Event date *"
            name="eventDate"
            type="date"
            value={form.eventDate}
            onChange={(e) => setField("eventDate", e.target.value)}
            error={errors.eventDate}
            required
          />
          <Input
            label="Delivery location *"
            name="deliveryLocation"
            placeholder="City or pincode, e.g. Chennai 600040"
            autoComplete="shipping address-level2"
            value={form.deliveryLocation}
            onChange={(e) => setField("deliveryLocation", e.target.value)}
            error={errors.deliveryLocation}
            required
          />

          <details className="group/optional-notes rounded-xl border border-brand-border bg-brand-card/60 shadow-brand-soft">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 p-4 marker:content-none [&::-webkit-details-marker]:hidden motion-safe:transition-colors [@media(hover:hover)_and_(pointer:fine)]:hover:bg-brand-muted/30">
              <span className="min-w-0">
                <span className="block text-sm font-semibold text-brand-text">Optional notes</span>
                <span className="text-caption mt-0.5 block truncate text-xs group-open/optional-notes:hidden">
                  Custom text, packaging, email, or full address
                </span>
              </span>
              <span
                className="shrink-0 text-lg font-normal text-brand-primary motion-safe:transition-transform group-open/optional-notes:rotate-45"
                aria-hidden
              >
                +
              </span>
            </summary>
            <div className="space-y-4 border-t border-brand-border px-4 pb-4 pt-4">
              <Input
                label="Email"
                name="email"
                type="email"
                autoComplete="email"
                value={form.email}
                onChange={(e) => setField("email", e.target.value)}
              />
              <Textarea
                label="Full delivery address"
                name="deliveryAddress"
                value={form.deliveryAddress}
                onChange={(e) => setField("deliveryAddress", e.target.value)}
                autoComplete="street-address"
                rows={2}
              />
              <Textarea
                label="Custom text, packaging, or other notes"
                name="additionalNotes"
                value={form.additionalNotes}
                onChange={(e) => setField("additionalNotes", e.target.value)}
                rows={3}
              />
            </div>
          </details>

          <div className="flex flex-col gap-3 border-t border-brand-border pt-6 sm:flex-row sm:flex-wrap sm:items-center">
            <Button type="submit" size="lg" className="inline-flex w-full gap-2 sm:w-auto">
              <WhatsAppIcon />
              Send via WhatsApp
            </Button>
            <Link href="/cart" className="w-full sm:w-auto">
              <Button type="button" variant="secondary" size="lg" className="w-full sm:w-auto">
                Back to cart
              </Button>
            </Link>
          </div>
          <p className="text-caption text-xs leading-relaxed">
            We&apos;ll get your number automatically when you send the message on WhatsApp.
          </p>
          </form>
        </div>

        <aside className="min-w-0 lg:sticky lg:top-24 lg:self-start">
          <section className="rounded-xl border border-brand-border bg-brand-card p-5 shadow-brand-soft">
            <h2 className="text-lg font-semibold text-brand-text">WhatsApp message preview</h2>
            {longMessage ? (
              <p className="mt-2 text-sm text-amber-900" role="status">
                This message is quite long; if WhatsApp truncates it, you can edit before sending.
              </p>
            ) : null}
            <pre
              className={cn(
                "text-caption mt-4 max-h-[min(24rem,50vh)] overflow-auto whitespace-pre-wrap rounded-lg",
                "border border-brand-border bg-brand-muted/60 p-4 text-xs leading-relaxed",
              )}
            >
              {preview || "Fill in the form to preview your enquiry."}
            </pre>
          </section>
        </aside>
      </div>
    </Container>
  );
}