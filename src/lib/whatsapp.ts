import { formatPrice } from "@/lib/format";
import { customerPublicUrl } from "@/config/hosts";

/** Business number for all storefront wa.me links (checkout, contact, product enquiry). */
export const WHATSAPP_PHONE_E164 =
  process.env.NEXT_PUBLIC_WHATSAPP_E164?.replace(/\D/g, "") || "917397424397";

export const WHATSAPP_PHONE_DISPLAY = "+91 7397424397";

export function buildWhatsAppUrl(message: string): string {
  const encoded = encodeURIComponent(message);
  return `https://wa.me/${WHATSAPP_PHONE_E164}?text=${encoded}`;
}

export function businessWhatsAppUrl(message?: string): string {
  if (!message?.trim()) {
    return `https://wa.me/${WHATSAPP_PHONE_E164}`;
  }
  return buildWhatsAppUrl(message);
}

export function buildGeneralEnquiryUrl(): string {
  return buildWhatsAppUrl(
    "Hi Gifts Corner Chennai! I would like to know more about your return gifts.",
  );
}

export function buildBulkEventQuoteMessage(): string {
  return [
    "Hi Gifts Corner Chennai!",
    "I'm planning an event and need a bulk quote (wedding / upanayanam / baby shower / corporate or other).",
    "Guest count / quantity:",
    "Event date:",
    "Budget range (optional):",
    "Please share curated catalog options and MOQ pricing. Thank you!",
  ].join("\n");
}

export function buildBulkEventQuoteUrl(): string {
  return buildWhatsAppUrl(buildBulkEventQuoteMessage());
}

export type ProductEnquiryParams = {
  productName: string;
  productSlug: string;
  quantity?: number;
  unitPrice?: number | null;
  currency?: string;
  estimatedTotal?: number | null;
};

export function buildProductEnquiryMessage(params: ProductEnquiryParams): string {
  const productUrl = `${customerPublicUrl()}/product/${params.productSlug}`;
  const lines = [
    "Hi Gifts Corner Chennai!",
    `I'm interested in: ${params.productName}`,
    `Link: ${productUrl}`,
  ];
  if (params.quantity != null && params.quantity > 0) {
    lines.push(`Quantity: ${params.quantity} pcs`);
  }
  if (params.unitPrice != null && params.currency) {
    lines.push(`Unit price (estimate): ${formatPrice(params.unitPrice, params.currency)}`);
  }
  if (params.estimatedTotal != null && params.currency) {
    lines.push(`Estimated total: ${formatPrice(params.estimatedTotal, params.currency)}`);
  }
  lines.push("Please confirm availability and final pricing. Thank you!");
  return lines.join("\n");
}

export function buildProductEnquiryUrl(params: ProductEnquiryParams): string {
  return buildWhatsAppUrl(buildProductEnquiryMessage(params));
}