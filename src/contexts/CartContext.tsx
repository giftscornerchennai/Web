"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { buildCartLineKey } from "@/lib/cart/line-key";
import { readCartFromStorage, writeCartToStorage } from "@/lib/cart/storage";
import type { CartStoredLine } from "@/lib/cart/types";
import { trackStorefrontEvent } from "@/lib/analytics/storefront-events";

type AddToCartInput = {
  productId: string;
  quantity: number;
  customisationNotes?: string;
};

type CartContextValue = {
  lines: CartStoredLine[];
  /** Distinct cart lines (products), not summed quantity. */
  itemCount: number;
  hydrated: boolean;
  addToCart: (input: AddToCartInput) => void;
  updateQuantity: (lineKey: string, quantity: number) => void;
  updateNotes: (lineKey: string, notes: string) => void;
  removeLine: (lineKey: string) => void;
  clearCart: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartStoredLine[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    queueMicrotask(() => {
      setLines(readCartFromStorage().lines);
      setHydrated(true);
    });
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    writeCartToStorage({ version: 1, lines, updatedAt: new Date().toISOString() });
  }, [lines, hydrated]);

  const itemCount = useMemo(() => lines.length, [lines]);

  const addToCart = useCallback((input: AddToCartInput) => {
    const notes = input.customisationNotes?.trim() ?? "";
    const lineKey = buildCartLineKey(input.productId, notes);
    const qty = Math.max(1, Math.floor(input.quantity));

    setLines((prev) => {
      const existing = prev.find((l) => l.lineKey === lineKey);
      if (existing) {
        trackStorefrontEvent("add_to_cart", { productId: input.productId, quantity: qty });
        return prev.map((l) =>
          l.lineKey === lineKey ? { ...l, quantity: l.quantity + qty } : l,
        );
      }
      trackStorefrontEvent("add_to_cart", { productId: input.productId, quantity: qty });
      return [
        ...prev,
        { lineKey, productId: input.productId, quantity: qty, customisationNotes: notes },
      ];
    });
  }, []);

  const updateQuantity = useCallback((lineKey: string, quantity: number) => {
    const qty = Math.floor(quantity);
    setLines((prev) => {
      if (qty <= 0) {
        return prev.filter((l) => l.lineKey !== lineKey);
      }
      return prev.map((l) => (l.lineKey === lineKey ? { ...l, quantity: qty } : l));
    });
  }, []);

  const updateNotes = useCallback((lineKey: string, notes: string) => {
    setLines((prev) => {
      const line = prev.find((l) => l.lineKey === lineKey);
      if (!line) return prev;
      const trimmed = notes;
      const newKey = buildCartLineKey(line.productId, trimmed);
      const without = prev.filter((l) => l.lineKey !== lineKey);
      const duplicate = without.find((l) => l.lineKey === newKey);
      if (duplicate) {
        return without.map((l) =>
          l.lineKey === newKey
            ? { ...l, quantity: l.quantity + line.quantity, customisationNotes: trimmed.trim() }
            : l,
        );
      }
      return [...without, { ...line, lineKey: newKey, customisationNotes: trimmed.trim() }];
    });
  }, []);

  const removeLine = useCallback((lineKey: string) => {
    setLines((prev) => prev.filter((l) => l.lineKey !== lineKey));
    trackStorefrontEvent("remove_from_cart", { lineKey });
  }, []);

  const clearCart = useCallback(() => {
    setLines([]);
  }, []);

  const value = useMemo(
    () => ({
      lines,
      itemCount,
      hydrated,
      addToCart,
      updateQuantity,
      updateNotes,
      removeLine,
      clearCart,
    }),
    [
      lines,
      itemCount,
      hydrated,
      addToCart,
      updateQuantity,
      updateNotes,
      removeLine,
      clearCart,
    ],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}