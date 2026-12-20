"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { cn } from "@/lib/cn";

export type CategoryChipItem = {
  id: string;
  name: string;
  slug: string;
};

type CategoryChipsNavProps = {
  categories: CategoryChipItem[];
  currentSlug: string;
  className?: string;
};

export function CategoryChipsNav({
  categories,
  currentSlug,
  className,
}: CategoryChipsNavProps) {
  const activeRef = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    const el = activeRef.current;
    if (!el) return;
    el.scrollIntoView({
      block: "nearest",
      inline: "center",
    });
  }, [currentSlug]);

  if (categories.length === 0) return null;

  return (
    <nav aria-label="Product categories" className={className}>
      <h2 className="text-sm font-semibold text-brand-text">Browse categories</h2>
      <ul className="mt-2 flex gap-2 overflow-x-auto pb-1 scroll-smooth [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {categories.map((c) => {
          const active = c.slug === currentSlug;
          return (
            <li key={c.id} className="shrink-0">
              <Link
                ref={active ? activeRef : undefined}
                href={`/category/${c.slug}`}
                scroll={false}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "inline-flex rounded-lg border px-3 py-1.5 text-sm motion-safe:transition-colors",
                  active
                    ? "border-brand-primary bg-brand-primary/10 font-semibold text-brand-primary"
                    : "border-brand-border text-brand-text hover:border-brand-primary hover:text-brand-primary",
                )}
              >
                {c.name}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}