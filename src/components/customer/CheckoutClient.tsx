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
import { CHECKOUT_EVENT_TYPES, CHECKOUT_DRAFT_STORAGE_KEY } from "@/lib/checkout/constants";
import {
  buildOrderEnquiryMessage,
  buildOrderEnquiryUrl,
  isMessageLikelyTooLong,
} from "@/lib/whatsapp-order";
import { formatPrice } from "@/lib/format";
import { trackStorefrontEvent } from "@/lib/analytics/storefront-events";
import { DeliveryInfoCard } from "@/components/customer/DeliveryInfoCard";

type FormState = {
  name: string;
  mobile: string;
  eventType: string;
  eventDate: string;
  deliveryCity: string;
  deliveryPincode: string;
  email: string;
  deliveryAddress: string;
  additionalNotes: string;
};

type FormErrors = Partial<Record<keyof FormState, string>>;

function validateForm(form: FormState): FormErrors {
  const errors: FormErrors = {};
  if (!form.name.trim()) errors.name = "Name is required.";
  const mobile = form.mobile.replace(/\s/g, "");
  if (!mobile || mobile.length < 10) errors.mobile = "Enter a valid mobile number.";
  if (!form.eventType) errors.eventType = "Select an event type.";
  if (!form.eventDate.trim()) errors.eventDate = "Event date is required.";
  if (!form.deliveryCity.trim()) errors.deliveryCity = "Delivery city is required.";
  const pin = form.deliveryPincode.trim();
  if (!pin || !/^\d{6}$/.test(pin)) errors.deliveryPincode = "Enter a valid 6-digit pincode.";
  return errors;
}

export function CheckoutClient() {
  const router = useRouter();
  const { lines, hydrated } = useCart();
  const [validation, setValidation] = useState<CartValidationResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState<FormState>({
    name: "",
    mobile: "",
    eventType: CHECKOUT_EVENT_TYPES[0],
    eventDate: "",
    deliveryCity: "",
    deliveryPincode: "",
    email: "",
    deliveryAddress: "",
    additionalNotes: "",
  });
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
    const customer = {
      name: form.name.trim(),
      mobile: form.mobile.trim(),
      eventType: form.eventType,
      eventDate: form.eventDate.trim(),
      deliveryCity: form.deliveryCity.trim(),
      deliveryPincode: form.deliveryPincode.trim(),
      email: form.email.trim() || undefined,
      deliveryAddress: form.deliveryAddress.trim() || undefined,
      additionalNotes: form.additionalNotes.trim() || undefined,
    };
    return buildOrderEnquiryMessage({
      customer,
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

    const customer = {
      name: form.name.trim(),
      mobile: form.mobile.trim(),
      eventType: form.eventType,
      eventDate: form.eventDate.trim(),
      deliveryCity: form.deliveryCity.trim(),
      deliveryPincode: form.deliveryPincode.trim(),
      email: form.email.trim() || undefined,
      deliveryAddress: form.deliveryAddress.trim() || undefined,
      additionalNotes: form.additionalNotes.trim() || undefined,
    };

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

  return (
    <Container className="py-8 sm:py-10">
      <h1 className="text-display text-2xl sm:text-3xl">Guest checkout</h1>
      <p className="text-caption mt-2 max-w-2xl text-sm">
        No login required. Review your details, then send enquiry. We use your information only to
        respond to this enquiry.
      </p>

      <div className="mt-8 grid gap-10 lg:grid-cols-2">
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            openWhatsApp();
          }}
          noValidate
        >
          <Input
            label="Your name *"
            name="name"
            autoComplete="name"
            value={form.name}
            onChange={(e) => setField("name", e.target.value)}
            error={errors.name}
            required
          />
          <Input
            label="WhatsApp / mobile number *"
            name="mobile"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            value={form.mobile}
            onChange={(e) => setField("mobile", e.target.value)}
            error={errors.mobile}
            required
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
              className="w-full rounded-lg border border-brand-border bg-brand-card px-3 py-2.5 text-sm"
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
            label="Delivery city *"
            name="deliveryCity"
            autoComplete="address-level2"
            value={form.deliveryCity}
            onChange={(e) => setField("deliveryCity", e.target.value)}
            error={errors.deliveryCity}
            required
          />
          <Input
            label="Delivery pincode *"
            name="deliveryPincode"
            inputMode="numeric"
            autoComplete="postal-code"
            value={form.deliveryPincode}
            onChange={(e) => setField("deliveryPincode", e.target.value)}
            error={errors.deliveryPincode}
            required
          />
          <Input
            label="Email (optional)"
            name="email"
            type="email"
            autoComplete="email"
            value={form.email}
            onChange={(e) => setField("email", e.target.value)}
          />
          <Textarea
            label="Full delivery address (optional)"
            name="deliveryAddress"
            value={form.deliveryAddress}
            onChange={(e) => setField("deliveryAddress", e.target.value)}
            autoComplete="street-address"
          />
          <Textarea
            label="Additional requirements (optional)"
            name="additionalNotes"
            value={form.additionalNotes}
            onChange={(e) => setField("additionalNotes", e.target.value)}
          />

          <p className="text-caption text-xs">
            Privacy: We use this information only to reply to your enquiry on WhatsApp. It is not
            shared with payment providers in this milestone.
          </p>

          <div className="flex flex-wrap gap-3 pt-2">
            <Button type="submit" size="lg">
              Send Enquiry
            </Button>
            <Link href="/cart">
              <Button type="button" variant="secondary" size="lg">
                Back to cart
              </Button>
            </Link>
          </div>
        </form>

        <aside className="space-y-4">
          <section className="rounded-xl border border-brand-border bg-brand-card p-4 shadow-brand-soft">
            <h2 className="text-lg font-semibold">Order summary</h2>
            <ul className="text-caption mt-3 space-y-2 text-sm">
              {validation.lines.map((line) => (
                <li key={line.lineKey} className="border-b border-brand-border pb-2">
                  <span className="font-medium text-brand-text">{line.name}</span>
                  <br />
                  {line.quantity} pcs ·{" "}
                  {line.subtotal != null
                    ? formatPrice(line.subtotal, line.currency)
                    : "Price on enquiry"}
                </li>
              ))}
            </ul>
            <p className="mt-3 text-sm">
              Estimated product subtotal:{" "}
              <strong>
                {validation.estimatedSubtotal != null
                  ? formatPrice(validation.estimatedSubtotal, validation.currency)
                  : "Enquire"}
              </strong>
            </p>
            <p className="text-caption mt-1 text-xs">Excludes delivery (see below).</p>
          </section>

          <DeliveryInfoCard deliveryCity={form.deliveryCity} />

          <section className="rounded-xl border border-brand-border bg-brand-muted/50 p-4">
            <h2 className="text-lg font-semibold">WhatsApp message preview</h2>
            {longMessage ? (
              <p className="mt-2 text-sm text-amber-900" role="status">
                This message is quite long; if WhatsApp truncates it, you can edit before sending.
              </p>
            ) : null}
            <pre className="text-caption mt-3 max-h-96 overflow-auto whitespace-pre-wrap rounded-lg border border-brand-border bg-brand-card p-3 text-xs leading-relaxed">
              {preview || "Fill in the form to preview your enquiry."}
            </pre>
          </section>
        </aside>
      </div>
    </Container>
  );
}