"use client";

import Link from "next/link";
import { useCart } from "@/contexts/CartContext";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { WHATSAPP_PHONE_DISPLAY, businessWhatsAppUrl } from "@/lib/whatsapp";

export default function CheckoutSentPage() {
  const { clearCart } = useCart();

  return (
    <Container className="py-10 sm:py-14">
      <div className="mx-auto max-w-lg rounded-xl border border-brand-border bg-brand-card p-6 text-center shadow-brand-soft sm:p-8">
        <h1 className="text-display text-2xl">Send your enquiry in WhatsApp</h1>
        <p className="text-lead mt-4 text-base">
          We opened WhatsApp to{" "}
          <a
            href={businessWhatsAppUrl()}
            className="font-semibold text-brand-primary hover:underline"
            target="_blank"
            rel="noopener noreferrer"
          >
            {WHATSAPP_PHONE_DISPLAY}
          </a>{" "}
          with your order details. You must tap <strong>Send</strong> in WhatsApp for us to receive
          your enquiry. This is not a confirmed order until we reply.
        </p>
        <p className="text-caption mt-4 text-sm">
          Your cart is still saved here until you finish. Come back after sending, or continue
          browsing.
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Button
            type="button"
            onClick={() => {
              clearCart();
            }}
          >
            I sent it — clear cart
          </Button>
          <Link href="/cart">
            <Button type="button" variant="secondary">
              Back to cart
            </Button>
          </Link>
          <Link href="/shop">
            <Button type="button" variant="ghost">
              Continue shopping
            </Button>
          </Link>
        </div>
      </div>
    </Container>
  );
}