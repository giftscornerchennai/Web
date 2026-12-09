"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/cn";
import { HeaderSearch } from "@/components/customer/HeaderSearch";
import { CartLink } from "@/components/customer/CartLink";

export function CustomerHeader() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 border-b border-brand-border bg-brand-card/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:gap-4 lg:py-4">
        <div className="flex items-center justify-between gap-3 lg:block">
          <Link
            href="/"
            className="text-lg font-semibold tracking-tight text-brand-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary"
          >
            {siteConfig.name}
          </Link>
        </div>

        <nav aria-label="Storefront" className="order-3 lg:order-2">
          <ul className="flex flex-wrap items-center gap-1 sm:gap-2">
            {siteConfig.customerNav.map((item) => {
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={cn(
                      "inline-flex items-center rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                      "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary",
                      active
                        ? "bg-brand-muted text-brand-text"
                        : "text-brand-text-muted hover:bg-brand-muted/60 hover:text-brand-text",
                    )}
                    aria-current={active ? "page" : undefined}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="order-2 flex items-center gap-2 lg:order-3">
          <HeaderSearch />
          <CartLink className="shrink-0" />
        </div>
      </div>
    </header>
  );
}
