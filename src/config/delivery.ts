/** Storefront delivery copy — keep in sync with WhatsApp order messages. */
export const deliveryPolicy = {
  headline: "Delivery charges apply",
  summary:
    "Delivery is not included in the product estimate below. We will confirm options based on your city and pincode.",
  withinChennai: {
    title: "Within Chennai",
    detail:
      "We arrange Porter for your delivery. You pay Porter directly when you collect your order — not to us at checkout.",
  },
  outsideChennai: {
    title: "Outside Chennai",
    detail: "We will confirm courier options and delivery charges on WhatsApp after your enquiry.",
  },
  whatsAppLines: [
    "Delivery charges: Applicable (not included in product subtotal)",
    "Within Chennai: We arrange Porter — you pay Porter directly when you collect your order",
    "Outside Chennai: Delivery options and charges to be confirmed on WhatsApp",
  ] as const,
};

export function isLikelyChennaiDelivery(city: string): boolean {
  return /chennai/i.test(city.trim());
}