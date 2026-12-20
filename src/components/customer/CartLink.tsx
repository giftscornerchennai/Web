"use client";

import Link from "next/link";
import { useCart } from "@/contexts/CartContext";
import { cn } from "@/lib/cn";

type CartLinkProps = {
  className?: string;
};

export function CartLink({ className }: CartLinkProps) {
  const { itemCount, hydrated } = useCart();
  const countLabel = hydrated ? itemCount : 0;

  return (
    <Link
      href="/cart"
      className={cn(
        "relative inline-flex items-center gap-1.5 rounded-lg border border-brand-border bg-brand-card px-3 py-2 text-sm font-semibold text-brand-text",
        "hover:bg-brand-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary",
        className,
      )}
      aria-label={countLabel ? `Cart, ${countLabel} pieces` : "Cart, empty"}
    >
      <svg aria-hidden width="18" height="18" viewBox="0 0 24 24" fill="none" className="shrink-0">
        <path
          d="M6 6h15l-1.5 9h-12L5 3H2"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="9" cy="20" r="1.5" fill="currentColor" />
        <circle cx="18" cy="20" r="1.5" fill="currentColor" />
      </svg>
      <span className="hidden sm:inline">Cart</span>
      <span
        className={cn(
          "inline-flex min-h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-xs tabular-nums",
          countLabel > 0
            ? "bg-brand-primary font-bold text-white"
            : "bg-brand-muted font-medium text-brand-text-muted",
        )}
        aria-hidden
      >
        {hydrated ? (countLabel > 99 ? "99+" : countLabel) : "—"}
      </span>
    </Link>
  );
}