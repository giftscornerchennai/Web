"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect } from "react";
import { useCart } from "@/contexts/CartContext";
import { validateCartOnClient } from "@/lib/cart/validate-client";
import {
  customerFromCheckoutForm,
  emptyCheckoutForm,
  readCheckoutDraftForm,
} from "@/lib/checkout/checkout-form";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { WHATSAPP_PHONE_DISPLAY, businessWhatsAppUrl } from "@/lib/whatsapp";
import { buildOrderEnquiryUrl } from "@/lib/whatsapp-order";

const ILLUSTRATION_SRC = "/brand/whatsapp-send-enquiry-illustration.png";

function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
    >
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
    </svg>
  );
}

export function CheckoutSentClient() {
  const { lines, hydrated, clearCart } = useCart();

  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState === "visible") {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, []);

  const reopenWhatsApp = useCallback(async () => {
    const fallback = () => {
      window.open(businessWhatsAppUrl(), "_blank", "noopener,noreferrer");
    };

    if (!hydrated || lines.length === 0) {
      fallback();
      return;
    }

    try {
      const validation = await validateCartOnClient(lines);
      if (validation.hasBlockingIssues) {
        fallback();
        return;
      }
      const form = readCheckoutDraftForm() ?? emptyCheckoutForm();
      const customer = customerFromCheckoutForm(form);
      const url = buildOrderEnquiryUrl({
        customer,
        lines: validation.lines,
        totalPieces: validation.totalPieces,
        estimatedSubtotal: validation.estimatedSubtotal,
        currency: validation.currency,
      });
      window.open(url, "_blank", "noopener,noreferrer");
    } catch {
      fallback();
    }
  }, [hydrated, lines]);

  return (
    <Container className="py-8 sm:py-12">
      <div className="mx-auto max-w-lg overflow-hidden rounded-xl border border-brand-border bg-brand-card text-center shadow-brand-soft">
        <div className="px-6 pt-8 sm:px-10">
          <Image
            src={ILLUSTRATION_SRC}
            alt="Tap Send in WhatsApp to complete your gift enquiry"
            width={1024}
            height={1024}
            className="mx-auto h-auto w-full max-h-52 max-w-sm object-contain sm:max-h-60"
            priority
          />

          <h1 className="text-display mt-6 text-2xl text-brand-text">Send your enquiry in WhatsApp</h1>

          <p className="text-lead mt-4 text-left text-sm leading-relaxed sm:text-base">
            We opened WhatsApp to{" "}
            <a
              href={businessWhatsAppUrl()}
              className="font-semibold text-brand-primary hover:underline"
              target="_blank"
              rel="noopener noreferrer"
            >
              {WHATSAPP_PHONE_DISPLAY}
            </a>{" "}
            with your order details.
          </p>

          <p className="mt-4 text-left text-sm leading-relaxed text-amber-950">
            <span className="mr-1 inline-block" aria-hidden>
              ⚠️
            </span>
            You must tap <strong>Send</strong> inside the WhatsApp app for us to receive your
            enquiry. This is not a confirmed order until we reply on WhatsApp.
          </p>

          <p className="text-caption mt-4 text-left text-sm leading-relaxed">
            Your cart is still saved here until you finish. Come back after sending, or continue
            browsing.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:justify-center">
            <Button
              type="button"
              size="lg"
              className="w-full sm:w-auto"
              onClick={() => {
                clearCart();
              }}
            >
              I sent it — clear cart
            </Button>
            <Link href="/cart" className="w-full sm:w-auto">
              <Button type="button" variant="secondary" size="lg" className="w-full sm:w-auto">
                Back to cart
              </Button>
            </Link>
            <Link href="/shop" className="w-full sm:w-auto">
              <Button type="button" variant="secondary" size="lg" className="w-full sm:w-auto">
                Continue shopping
              </Button>
            </Link>
          </div>

          <button
            type="button"
            onClick={() => void reopenWhatsApp()}
            className="mt-6 inline-flex items-center justify-center gap-2 text-sm font-medium text-brand-primary hover:underline"
          >
            <WhatsAppIcon className="text-[#25D366]" />
            Didn&apos;t open? Tap here to open WhatsApp again
          </button>
        </div>

        <p className="text-caption mt-8 border-t border-brand-border bg-brand-muted/80 px-6 py-4 text-sm leading-relaxed sm:px-10">
          Once sent, we typically reply on WhatsApp within 15–20 minutes with delivery options.
        </p>
      </div>
    </Container>
  );
}