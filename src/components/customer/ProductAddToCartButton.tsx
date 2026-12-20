"use client";

import { useEffect, useRef, useState } from "react";
import { useCart } from "@/contexts/CartContext";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";

type ProductAddToCartButtonProps = {
  productId: string;
  quantity: number;
  customisationNotes?: string;
  disabled?: boolean;
  size?: "sm" | "md" | "lg";
  className?: string;
  /** When true, success label includes MOQ quantity (e.g. Added (50 pcs)). */
  showQuantityInAddedLabel?: boolean;
};

const ADDED_RESET_MS = 2500;

export function ProductAddToCartButton({
  productId,
  quantity,
  customisationNotes = "",
  disabled,
  size = "md",
  className,
  showQuantityInAddedLabel = false,
}: ProductAddToCartButtonProps) {
  const { addToCart } = useCart();
  const [added, setAdded] = useState(false);
  const resetRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (resetRef.current) clearTimeout(resetRef.current);
    };
  }, []);

  const addedLabel = showQuantityInAddedLabel
    ? `Added (${quantity} pcs)`
    : "Added to cart";

  return (
    <Button
      type="button"
      size={size}
      variant={added ? "secondary" : "primary"}
      disabled={disabled}
      className={cn(
        "min-h-11 rounded-xl text-sm font-semibold shadow-brand-soft",
        added && "border-brand-primary text-brand-primary",
        className,
      )}
      aria-live="polite"
      onClick={() => {
        addToCart({ productId, quantity, customisationNotes });
        setAdded(true);
        if (resetRef.current) clearTimeout(resetRef.current);
        resetRef.current = setTimeout(() => setAdded(false), ADDED_RESET_MS);
      }}
    >
      {added ? addedLabel : "Add to cart"}
    </Button>
  );
}