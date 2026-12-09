import type { Metadata } from "next";
import { CheckoutClient } from "@/components/customer/CheckoutClient";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = {
  ...buildPageMetadata({
    title: "Checkout",
    description: "Guest checkout — send your return gift enquiry on WhatsApp.",
    pathname: "/checkout",
    noIndex: true,
  }),
};

export default function CheckoutPage() {
  return <CheckoutClient />;
}