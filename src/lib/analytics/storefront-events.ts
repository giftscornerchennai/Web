export type StorefrontEventName =
  | "add_to_cart"
  | "remove_from_cart"
  | "view_cart"
  | "begin_checkout"
  | "whatsapp_checkout_click";

type DataLayerItem = Record<string, unknown>;

declare global {
  interface Window {
    dataLayer?: DataLayerItem[];
  }
}

export function trackStorefrontEvent(
  name: StorefrontEventName,
  params?: Record<string, string | number | boolean | null | undefined>,
): void {
  if (typeof window === "undefined") return;
  const payload: DataLayerItem = { event: name, ...params };
  if (Array.isArray(window.dataLayer)) {
    window.dataLayer.push(payload);
  }
}