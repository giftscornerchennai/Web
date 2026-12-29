"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useState } from "react";
import { allProductsLabel, siteConfig } from "@/config/site";
import {
  categoryHref,
  categorySlugFromPathname,
  combosNav,
  isComboCategorySlug,
  isOccasionCategorySlug,
  shopByOccasionNav,
  type ShopNavItem,
} from "@/config/shop-nav";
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

function isMaterialCategoriesActive(pathname: string, materialSlugs: Set<string>) {
  if (pathname === CATEGORIES_PATH) return true;
  const slug = categorySlugFromPathname(pathname);
  if (slug && materialSlugs.has(slug)) return true;
  if (slug && (isOccasionCategorySlug(slug) || isComboCategorySlug(slug))) return false;
  return pathname.startsWith("/category/");
}

function isOccasionNavActive(pathname: string) {
  const slug = categorySlugFromPathname(pathname);
  return slug != null && isOccasionCategorySlug(slug);
}

function isComboNavActive(pathname: string) {
  const slug = categorySlugFromPathname(pathname);
  return slug != null && isComboCategorySlug(slug);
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

function SlugMenuLinks({
  items,
  onNavigate,
  className,
}: {
  items: ShopNavItem[];
  onNavigate?: () => void;
  className?: string;
}) {
  return (
    <ul className={className}>
      {items.map((item) => (
        <li key={item.slug}>
          <Link
            href={categoryHref(item.slug)}
            onClick={onNavigate}
            className="block rounded-md px-3 py-2 text-sm text-brand-text-muted hover:bg-brand-muted/60 hover:text-brand-text"
          >
            {item.label}
          </Link>
        </li>
      ))}
    </ul>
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
            href={categoryHref(cat.slug)}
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

function DesktopNavDropdown({
  menuLabel,
  indexHref,
  active,
  menuId,
  menuContent,
}: {
  menuLabel: string;
  indexHref: string;
  active: boolean;
  menuId: string;
  menuContent: (closeMenu: () => void) => React.ReactNode;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const closeMenu = () => setOpen(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  return (
    <div
      className="relative"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={closeMenu}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          closeMenu();
        }
      }}
    >
      <Link
        href={indexHref}
        className={cn(linkClass(active, "row"), "gap-0.5 pr-2")}
        aria-current={active ? "page" : undefined}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
      >
        {menuLabel}
        <Chevron open={open} />
      </Link>
      <div
        id={menuId}
        role="menu"
        hidden={!open}
        className={cn(
          "absolute left-0 top-full z-50 min-w-[13rem] pt-1 transition-opacity duration-150",
          open ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0",
        )}
      >
        <div className="max-h-[min(70vh,20rem)] overflow-y-auto rounded-xl border border-brand-border bg-brand-card py-1 shadow-brand-soft">
          {menuContent(closeMenu)}
        </div>
      </div>
    </div>
  );
}

function DesktopSlugNavDropdown({
  menuLabel,
  items,
  pathname,
  isActive,
  indexHref,
}: {
  menuLabel: string;
  items: ShopNavItem[];
  pathname: string;
  isActive: (pathname: string) => boolean;
  indexHref: string;
}) {
  const menuId = useId();
  const active = isActive(pathname);

  if (items.length === 0) {
    return (
      <Link href={indexHref} className={linkClass(active, "row")} aria-current={active ? "page" : undefined}>
        {menuLabel}
      </Link>
    );
  }

  return (
    <DesktopNavDropdown
      menuLabel={menuLabel}
      indexHref={indexHref}
      active={active}
      menuId={menuId}
      menuContent={(closeMenu) => <SlugMenuLinks items={items} onNavigate={closeMenu} />}
    />
  );
}

function DesktopCategoriesDropdown({
  categories,
  pathname,
  materialSlugs,
}: {
  categories: CustomerNavCategory[];
  pathname: string;
  materialSlugs: Set<string>;
}) {
  const active = isMaterialCategoriesActive(pathname, materialSlugs);
  const menuId = useId();

  if (categories.length === 0) {
    return (
      <Link href={CATEGORIES_PATH} className={linkClass(active, "row")} aria-current={active ? "page" : undefined}>
        Categories
      </Link>
    );
  }

  return (
    <DesktopNavDropdown
      menuLabel="Categories"
      indexHref={CATEGORIES_PATH}
      active={active}
      menuId={menuId}
      menuContent={(closeMenu) => (
        <CategoryLinks categories={categories} onNavigate={closeMenu} />
      )}
    />
  );
}

function MobileSlugNavItem({
  menuLabel,
  items,
  pathname,
  isActive,
  indexHref,
  onNavigate,
}: {
  menuLabel: string;
  items: ShopNavItem[];
  pathname: string;
  isActive: (pathname: string) => boolean;
  indexHref: string;
  onNavigate?: () => void;
}) {
  const [open, setOpen] = useState(false);
  const active = isActive(pathname);
  const panelId = useId();

  if (items.length === 0) {
    return (
      <Link
        href={indexHref}
        onClick={onNavigate}
        className={linkClass(active, "column")}
        aria-current={active ? "page" : undefined}
      >
        {menuLabel}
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
        <span>{menuLabel}</span>
        <Chevron open={open} />
      </button>
      <div
        id={panelId}
        hidden={!open}
        className="mb-1 ml-3 border-l-2 border-brand-border/80 pl-2"
      >
        <SlugMenuLinks
          items={items}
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

function MobileCategoriesItem({
  categories,
  pathname,
  materialSlugs,
  onNavigate,
}: {
  categories: CustomerNavCategory[];
  pathname: string;
  materialSlugs: Set<string>;
  onNavigate?: () => void;
}) {
  const [open, setOpen] = useState(false);
  const active = isMaterialCategoriesActive(pathname, materialSlugs);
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
        className="mb-1 ml-3 border-l-2 border-brand-border/80 pl-2"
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

const OCCASION_INDEX = categoryHref(shopByOccasionNav[0]!.slug);
const COMBO_INDEX = categoryHref(combosNav[0]!.slug);

export function CustomerMainNav({ categories, layout, onNavigate }: CustomerMainNavProps) {
  const pathname = usePathname();
  const materialSlugs = new Set(categories.map((c) => c.slug));

  const withoutCategories = siteConfig.customerNav.filter((item) => item.href !== CATEGORIES_PATH);
  const leadingNav = withoutCategories.filter((item) => item.href === "/" || item.href === "/shop");
  const trailingNav = withoutCategories.filter((item) => item.href !== "/" && item.href !== "/shop");

  function renderFlatLink(item: (typeof siteConfig.customerNav)[number]) {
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
  }

  return (
    <ul
      className={cn(
        layout === "row"
          ? "flex flex-wrap items-center gap-0.5 sm:gap-1"
          : "flex flex-col gap-1",
      )}
    >
      {leadingNav.map(renderFlatLink)}

      <li className={layout === "row" ? "list-none" : "w-full"}>
        {layout === "row" ? (
          <DesktopSlugNavDropdown
            menuLabel="Shop by occasion"
            items={shopByOccasionNav}
            pathname={pathname}
            isActive={isOccasionNavActive}
            indexHref={OCCASION_INDEX}
          />
        ) : (
          <MobileSlugNavItem
            menuLabel="Shop by occasion"
            items={shopByOccasionNav}
            pathname={pathname}
            isActive={isOccasionNavActive}
            indexHref={OCCASION_INDEX}
            onNavigate={onNavigate}
          />
        )}
      </li>

      <li className={layout === "row" ? "list-none" : "w-full"}>
        {layout === "row" ? (
          <DesktopSlugNavDropdown
            menuLabel="Combos"
            items={combosNav}
            pathname={pathname}
            isActive={isComboNavActive}
            indexHref={COMBO_INDEX}
          />
        ) : (
          <MobileSlugNavItem
            menuLabel="Combos"
            items={combosNav}
            pathname={pathname}
            isActive={isComboNavActive}
            indexHref={COMBO_INDEX}
            onNavigate={onNavigate}
          />
        )}
      </li>

      <li className={layout === "row" ? "list-none" : "w-full"}>
        {layout === "row" ? (
          <DesktopCategoriesDropdown
            categories={categories}
            pathname={pathname}
            materialSlugs={materialSlugs}
          />
        ) : (
          <MobileCategoriesItem
            categories={categories}
            pathname={pathname}
            materialSlugs={materialSlugs}
            onNavigate={onNavigate}
          />
        )}
      </li>

      {trailingNav.map(renderFlatLink)}
    </ul>
  );
}