/** Persisted in localStorage (guest cart). Prices are never stored.authoritatively here. */
export type CartStoredLine = {
  lineKey: string;
  productId: string;
  quantity: number;
  customisationNotes: string;
};

export type CartState = {
  version: 1;
  lines: CartStoredLine[];
  updatedAt: string;
};

export const CART_STORAGE_KEY = "giftscornerchennai.cart.v1";