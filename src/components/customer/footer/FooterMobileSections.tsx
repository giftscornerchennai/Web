"use client";

import Link from "next/link";
import type { Category } from "@/types/catalog";
import {
  footerComboLinks,
  footerCompanyLinks,
  footerLocationChip,
  footerOccasionLinks,
  FOOTER_CATEGORY_PREVIEW_LIMIT,
} from "@/config/footer";
import { cn } from "@/lib/cn";

type FooterMobileSectionsProps = {
  categories: Category[];
};

const linkClass = "text-brand-text-muted hover:text-brand-primary";

function Accordion({
  title,
  children,
  defaultOpen = false,
}: {
  title: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
}) {
  return (
    <details
      className="group border-b border-brand-border last:border-b-0"
      open={defaultOpen}
    >
      <summary
        className={cn(
          "flex cursor-pointer list-none items-center justify-between py-3 text-sm font-semibold text-brand-text",
          "[&::-webkit-details-marker]:hidden",
          "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary",
        )}
      >
        {title}
        <span
          className="text-brand-text-muted transition-transform group-open:rotate-45"
          aria-hidden
        >
          +
        </span>
      </summary>
      <div className="pb-4">{children}</div>
    </details>
  );
}

export function FooterMobileSections({ categories }: FooterMobileSectionsProps) {
  const preview = categories.slice(0, FOOTER_CATEGORY_PREVIEW_LIMIT);

  return (
    <div className="lg:hidden">
      <div className="rounded-xl border border-brand-border bg-brand-card px-4">
        <Accordion title="Shop by occasion">
          <ul className="space-y-2 text-sm">
            {footerOccasionLinks.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className={linkClass}>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </Accordion>

        <Accordion title="Combos">
          <ul className="space-y-2 text-sm">
            {footerComboLinks.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className={linkClass}>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </Accordion>

        <Accordion title="Shop categories">
          <ul className="space-y-2 text-sm">
            {preview.map((cat) => (
              <li key={cat.id}>
                <Link href={`/category/${cat.slug}`} className={linkClass}>
                  {cat.name}
                </Link>
              </li>
            ))}
          </ul>
          <Link href="/categories" className={cn("mt-3 inline-block text-sm font-medium", linkClass)}>
            View all categories
          </Link>
        </Accordion>

        <Accordion title="Help &amp; info">
          <ul className="space-y-2 text-sm">
            {footerCompanyLinks.map((item) => (
              <li key={item.label}>
                {"href" in item ? (
                  <Link href={item.href} className={linkClass}>
                    {item.label}
                  </Link>
                ) : (
                  <span className="text-brand-text-muted">{item.label} — coming soon</span>
                )}
              </li>
            ))}
          </ul>
        </Accordion>
      </div>

      <p className="mt-4 text-center text-xs font-medium text-brand-text-muted">{footerLocationChip}</p>
    </div>
  );
}