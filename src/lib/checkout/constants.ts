export const CHECKOUT_EVENT_TYPES = [
  "Wedding",
  "Engagement",
  "Baby shower",
  "Birthday",
  "Anniversary",
  "Pooja / Festival",
  "Corporate event",
  "Other",
] as const;

export type CheckoutEventType = (typeof CHECKOUT_EVENT_TYPES)[number];

export const CHECKOUT_DRAFT_STORAGE_KEY = "giftscornerchennai.checkout-draft.v1";