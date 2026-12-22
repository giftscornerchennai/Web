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
  const showBadge = hydrated && countLabel > 0;

  return (
    <Link
      href="/cart"
      className={cn(
        "relative inline-flex items-center justify-center rounded-lg p-0 text-brand-text",
        "hover:bg-brand-muted/80",
        className,
      )}
      aria-label={
        countLabel
          ? `Cart, ${countLabel} item${countLabel === 1 ? "" : "s"}`
          : "Cart, empty"
      }
    >
      <span className="relative inline-flex shrink-0">
        <svg aria-hidden width="22" height="22" viewBox="0 0 24 24" fill="none">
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
        {showBadge ? (
          <span
            className="absolute -right-2 -top-2 inline-flex min-h-[1.125rem] min-w-[1.125rem] items-center justify-center rounded-full bg-brand-primary px-1 text-[0.625rem] font-bold leading-none tabular-nums text-white ring-2 ring-brand-card"
            aria-hidden
          >
            {countLabel > 99 ? "99+" : countLabel}
          </span>
        ) : null}
      </span>
    </Link>
  );
}