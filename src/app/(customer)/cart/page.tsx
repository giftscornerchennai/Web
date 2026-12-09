import type { Metadata } from "next";
import { CartPageClient } from "@/components/customer/CartPageClient";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = {
  ...buildPageMetadata({
    title: "Cart",
    description: "Review your return gift selection before WhatsApp checkout.",
    pathname: "/cart",
    noIndex: true,
  }),
};

export default function CartPage() {
  return <CartPageClient />;
}