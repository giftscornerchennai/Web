import type { CartState, CartStoredLine } from "@/lib/cart/types";
import { CART_STORAGE_KEY } from "@/lib/cart/types";

const EMPTY: CartState = {
  version: 1,
  lines: [],
  updatedAt: new Date(0).toISOString(),
};

export function readCartFromStorage(): CartState {
  if (typeof window === "undefined") return EMPTY;
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return EMPTY;
    const parsed = JSON.parse(raw) as CartState;
    if (parsed?.version !== 1 || !Array.isArray(parsed.lines)) return EMPTY;
    const lines = parsed.lines.filter(isValidLine);
    return { version: 1, lines, updatedAt: parsed.updatedAt ?? new Date().toISOString() };
  } catch {
    return EMPTY;
  }
}

function isValidLine(line: unknown): line is CartStoredLine {
  if (!line || typeof line !== "object") return false;
  const l = line as CartStoredLine;
  return (
    typeof l.lineKey === "string" &&
    typeof l.productId === "string" &&
    typeof l.quantity === "number" &&
    Number.isFinite(l.quantity) &&
    typeof l.customisationNotes === "string"
  );
}

export function writeCartToStorage(state: CartState): void {
  if (typeof window === "undefined") return;
  const next: CartState = {
    version: 1,
    lines: state.lines,
    updatedAt: new Date().toISOString(),
  };
  window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(next));
}