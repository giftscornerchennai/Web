export function parseDeliveryLocation(raw: string): {
  deliveryCity: string;
  deliveryPincode: string;
} {
  const trimmed = raw.trim();
  const pinMatch = trimmed.match(/\b(\d{6})\b/);
  if (pinMatch) {
    const deliveryPincode = pinMatch[1];
    const deliveryCity =
      trimmed
        .replace(pinMatch[0], "")
        .replace(/[,–-]\s*$/, "")
        .trim() || trimmed;
    return { deliveryCity, deliveryPincode };
  }
  return { deliveryCity: trimmed, deliveryPincode: "" };
}