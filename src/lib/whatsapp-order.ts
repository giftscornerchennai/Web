import { formatPrice } from "@/lib/format";
import { deliveryPolicy, isLikelyChennaiDelivery } from "@/config/delivery";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import type { ValidatedCartLine } from "@/types/cart";
import type { CheckoutEventType } from "@/lib/checkout/constants";

export type OrderEnquiryCustomer = {
  name: string;
  mobile: string;
  eventType: CheckoutEventType | string;
  eventDate: string;
  deliveryCity: string;
  deliveryPincode: string;
  email?: string;
  deliveryAddress?: string;
  additionalNotes?: string;
};

export type BuildOrderEnquiryMessageParams = {
  customer: OrderEnquiryCustomer;
  lines: ValidatedCartLine[];
  totalPieces: number;
  estimatedSubtotal: number | null;
  currency: string;
};

const DISCLAIMER =
  "Prices and availability are subject to final confirmation by Giftscornerchennai. This is an order enquiry and not a confirmed order.";

export function buildOrderEnquiryMessage(params: BuildOrderEnquiryMessageParams): string {
  const { customer, lines, totalPieces, estimatedSubtotal, currency } = params;
  const blocks: string[] = [];

  blocks.push("GIFTSCORNERCHENNAI – NEW ORDER ENQUIRY");
  blocks.push("");
  blocks.push("Customer Details:");
  blocks.push(`Name: ${customer.name}`);
  blocks.push(`Mobile: ${customer.mobile}`);
  if (customer.email?.trim()) blocks.push(`Email: ${customer.email.trim()}`);
  blocks.push(`Event: ${customer.eventType}`);
  blocks.push(`Event Date: ${customer.eventDate}`);
  blocks.push(`Delivery City: ${customer.deliveryCity}`);
  blocks.push(`Pincode: ${customer.deliveryPincode}`);
  if (customer.deliveryAddress?.trim()) {
    blocks.push(`Address: ${customer.deliveryAddress.trim()}`);
  } else {
    blocks.push("Address: (not provided)");
  }

  blocks.push("");
  blocks.push("Order Items:");

  for (const line of lines) {
    blocks.push("---");
    blocks.push(`Product: ${line.name}`);
    blocks.push(`Quantity: ${line.quantity}`);
    blocks.push(`MOQ: ${line.minimumOrderQuantity}`);
    if (line.unitPrice != null) {
      blocks.push(`Unit price: ${formatPrice(line.unitPrice, line.currency)}`);
    } else {
      blocks.push("Unit price: Enquire");
    }
    if (line.subtotal != null) {
      blocks.push(`Subtotal: ${formatPrice(line.subtotal, line.currency)}`);
    } else {
      blocks.push("Subtotal: Enquire");
    }
    if (line.customisationNotes.trim()) {
      blocks.push(`Customisation: ${line.customisationNotes.trim()}`);
    }
  }

  blocks.push("");
  blocks.push("Order Summary:");
  blocks.push(`Total pieces: ${totalPieces}`);
  if (estimatedSubtotal != null) {
    blocks.push(`Estimated subtotal: ${formatPrice(estimatedSubtotal, currency)}`);
  } else {
    blocks.push("Estimated subtotal: Enquire (some items need confirmation)");
  }
  blocks.push("Delivery:");
  for (const line of deliveryPolicy.whatsAppLines) {
    blocks.push(`- ${line}`);
  }
  if (isLikelyChennaiDelivery(customer.deliveryCity)) {
    blocks.push("- Customer city: Chennai area (Porter delivery applies)");
  }
  if (estimatedSubtotal != null) {
    blocks.push(
      `Estimated product total: ${formatPrice(estimatedSubtotal, currency)} (delivery extra, as applicable)`,
    );
  } else {
    blocks.push("Estimated product total: To be confirmed on WhatsApp (delivery extra, as applicable)");
  }

  if (customer.additionalNotes?.trim()) {
    blocks.push("");
    blocks.push("Additional Notes:");
    blocks.push(customer.additionalNotes.trim());
  }

  blocks.push("");
  blocks.push(DISCLAIMER);

  return blocks.join("\n");
}

export function buildOrderEnquiryUrl(params: BuildOrderEnquiryMessageParams): string {
  return buildWhatsAppUrl(buildOrderEnquiryMessage(params));
}

/** wa.me practical limit ~ few thousand chars; warn in UI if exceeded */
export const WHATSAPP_MESSAGE_WARN_LENGTH = 3500;

export function isMessageLikelyTooLong(message: string): boolean {
  return message.length > WHATSAPP_MESSAGE_WARN_LENGTH;
}