import { CHECKOUT_DRAFT_STORAGE_KEY, CHECKOUT_EVENT_TYPES } from "@/lib/checkout/constants";
import { parseDeliveryLocation } from "@/lib/checkout/parse-delivery-location";
import type { OrderEnquiryCustomer } from "@/lib/whatsapp-order";

export type CheckoutFormState = {
  name: string;
  eventType: string;
  eventDate: string;
  deliveryLocation: string;
  email: string;
  deliveryAddress: string;
  additionalNotes: string;
};

export const emptyCheckoutForm = (): CheckoutFormState => ({
  name: "",
  eventType: CHECKOUT_EVENT_TYPES[0],
  eventDate: "",
  deliveryLocation: "",
  email: "",
  deliveryAddress: "",
  additionalNotes: "",
});

export function customerFromCheckoutForm(
  form: CheckoutFormState,
  options?: { previewPending?: boolean },
): OrderEnquiryCustomer {
  const pending = options?.previewPending;
  const pick = (value: string) => {
    const trimmed = value.trim();
    if (pending && !trimmed) return "[Pending]";
    return trimmed;
  };

  let deliveryCity = "";
  let deliveryPincode = "";
  if (pending && !form.deliveryLocation.trim()) {
    deliveryCity = "[Pending]";
  } else {
    const parsed = parseDeliveryLocation(form.deliveryLocation);
    deliveryCity = parsed.deliveryCity;
    deliveryPincode = parsed.deliveryPincode;
  }

  return {
    name: pick(form.name),
    mobile: pending ? "[Pending]" : "",
    eventType: form.eventType,
    eventDate: pick(form.eventDate),
    deliveryCity: pending ? pick(deliveryCity) : deliveryCity.trim(),
    deliveryPincode: pending ? pick(deliveryPincode) : deliveryPincode.trim(),
    email: form.email.trim() || undefined,
    deliveryAddress: form.deliveryAddress.trim() || undefined,
    additionalNotes: form.additionalNotes.trim() || undefined,
  };
}

export function readCheckoutDraftForm(): CheckoutFormState | null {
  if (typeof sessionStorage === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(CHECKOUT_DRAFT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { form?: Partial<CheckoutFormState> };
    if (!parsed.form || typeof parsed.form !== "object") return null;
    return { ...emptyCheckoutForm(), ...parsed.form };
  } catch {
    return null;
  }
}