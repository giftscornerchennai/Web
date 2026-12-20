"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useId, useState } from "react";
import { allProductsLabel, siteConfig } from "@/config/site";
import { cn } from "@/lib/cn";

export type CustomerNavCategory = {
  id: string;
  name: string;
  slug: string;
};

const CATEGORIES_PATH = "/categories";

function isNavActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}

function isCategoriesActive(pathname: string) {
  return pathname === CATEGORIES_PATH || pathname.startsWith("/category/");
}

const linkClass = (active: boolean, layout: "row" | "column") =>
  cn(
    "inline-flex items-center rounded-lg px-3 py-2 text-sm font-medium transition-colors",
    "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary",
    layout === "column" && "w-full py-3",
    active
      ? "bg-brand-muted text-brand-text"
      : "text-brand-text-muted hover:bg-brand-muted/60 hover:text-brand-text",
  );

function Chevron({ open }: { open: boolean }) {
  return (
    <svg
      aria-hidden
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      className={cn("ml-1 shrink-0 transition-transform", open && "rotate-180")}
    >
      <path
        d="M6 9l6 6 6-6"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function CategoryLinks({
  categories,
  onNavigate,
  className,
}: {
  categories: CustomerNavCategory[];
  onNavigate?: () => void;
  className?: string;
}) {
  return (
    <ul className={className}>
      {categories.map((cat) => (
        <li key={cat.id}>
          <Link
            href={`/category/${cat.slug}`}
            onClick={onNavigate}
            className="block rounded-md px-3 py-2 text-sm text-brand-text-muted hover:bg-brand-muted/60 hover:text-brand-text"
          >
            {cat.name}
          </Link>
        </li>
      ))}
    </ul>
  );
}

function DesktopCategoriesDropdown({
  categories,
  pathname,
}: {
  categories: CustomerNavCategory[];
  pathname: string;
}) {
  const active = isCategoriesActive(pathname);
  const menuId = useId();

  if (categories.length === 0) {
    return (
      <Link href={CATEGORIES_PATH} className={linkClass(active, "row")} aria-current={active ? "page" : undefined}>
        Categories
      </Link>
    );
  }

  return (
    <div className="group relative">
      <Link
        href={CATEGORIES_PATH}
        className={cn(linkClass(active, "row"), "gap-0.5 pr-2")}
        aria-current={active ? "page" : undefined}
        aria-haspopup="menu"
        aria-controls={menuId}
      >
        Categories
        <Chevron open={false} />
      </Link>
      <div
        id={menuId}
        role="menu"
        className={cn(
          "pointer-events-none absolute left-0 top-full z-50 min-w-[13rem] pt-1 opacity-0 transition-opacity duration-150",
          "group-hover:pointer-events-auto group-hover:opacity-100",
          "group-focus-within:pointer-events-auto group-focus-within:opacity-100",
        )}
      >
        <CategoryLinks
          categories={categories}
          className="max-h-[min(70vh,20rem)] overflow-y-auto rounded-xl border border-brand-border bg-brand-card py-1 shadow-brand-soft"
        />
      </div>
    </div>
  );
}

function MobileCategoriesItem({
  categories,
  pathname,
  onNavigate,
}: {
  categories: CustomerNavCategory[];
  pathname: string;
  onNavigate?: () => void;
}) {
  const [open, setOpen] = useState(false);
  const active = isCategoriesActive(pathname);
  const panelId = useId();

  if (categories.length === 0) {
    return (
      <Link
        href={CATEGORIES_PATH}
        onClick={onNavigate}
        className={linkClass(active, "column")}
        aria-current={active ? "page" : undefined}
      >
        Categories
      </Link>
    );
  }

  return (
    <div className="w-full">
      <button
        type="button"
        className={cn(linkClass(active, "column"), "justify-between text-left")}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((v) => !v)}
      >
        <span>Categories</span>
        <Chevron open={open} />
      </button>
      <div
        id={panelId}
        hidden={!open}
        className="border-l-2 border-brand-border/80 pl-2 ml-3 mb-1"
      >
        <CategoryLinks
          categories={categories}
          onNavigate={() => {
            setOpen(false);
            onNavigate?.();
          }}
          className="flex flex-col gap-0.5 py-1"
        />
      </div>
    </div>
  );
}

type CustomerMainNavProps = {
  categories: CustomerNavCategory[];
  layout: "row" | "column";
  onNavigate?: () => void;
};

export function CustomerMainNav({ categories, layout, onNavigate }: CustomerMainNavProps) {
  const pathname = usePathname();

  return (
    <ul
      className={cn(
        layout === "row"
          ? "flex flex-wrap items-center gap-1 sm:gap-2"
          : "flex flex-col gap-1",
      )}
    >
      {siteConfig.customerNav.map((item) => {
        if (item.href === CATEGORIES_PATH) {
          return (
            <li key={item.href} className={layout === "row" ? "list-none" : "w-full"}>
              {layout === "row" ? (
                <DesktopCategoriesDropdown categories={categories} pathname={pathname} />
              ) : (
                <MobileCategoriesItem
                  categories={categories}
                  pathname={pathname}
                  onNavigate={onNavigate}
                />
              )}
            </li>
          );
        }

        const active = isNavActive(pathname, item.href);
        const label = item.href === "/shop" ? allProductsLabel : item.label;

        return (
          <li key={item.href} className={layout === "column" ? "w-full" : undefined}>
            <Link
              href={item.href}
              onClick={onNavigate}
              className={linkClass(active, layout)}
              aria-current={active ? "page" : undefined}
            >
              {label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}