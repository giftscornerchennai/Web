"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/cn";
import {
  CustomerMainNav,
  type CustomerNavCategory,
} from "@/components/customer/CustomerMainNav";
import { HeaderSearch } from "@/components/customer/HeaderSearch";
import { CartLink } from "@/components/customer/CartLink";

type CustomerHeaderProps = {
  categories: CustomerNavCategory[];
};

function MenuIcon({ open }: { open: boolean }) {
  if (open) {
    return (
      <svg aria-hidden width="22" height="22" viewBox="0 0 24 24" fill="none">
        <path
          d="M6 6l12 12M18 6 6 18"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  return (
    <svg aria-hidden width="22" height="22" viewBox="0 0 24 24" fill="none">
      <path
        d="M4 7h16M4 12h16M4 17h16"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function CustomerHeader({ categories }: CustomerHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [overlayTop, setOverlayTop] = useState(0);
  const topBarRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setMenuOpen(false);
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  useEffect(() => {
    if (!menuOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [menuOpen]);

  useLayoutEffect(() => {
    if (!menuOpen) return;

    function syncOverlayTop() {
      const bar = topBarRef.current;
      if (!bar) return;
      setOverlayTop(bar.getBoundingClientRect().bottom);
    }

    syncOverlayTop();
    window.addEventListener("resize", syncOverlayTop);
    window.addEventListener("scroll", syncOverlayTop, { passive: true });
    return () => {
      window.removeEventListener("resize", syncOverlayTop);
      window.removeEventListener("scroll", syncOverlayTop);
    };
  }, [menuOpen]);

  return (
    <header
      className={cn(
        "relative sticky top-0 z-50 border-b border-brand-border",
        menuOpen ? "bg-brand-card md:bg-brand-card/95" : "bg-brand-card/95 backdrop-blur-sm",
      )}
    >
      {menuOpen ? (
        <button
          type="button"
          className="fixed inset-x-0 bottom-0 z-[55] bg-brand-text/25 md:hidden"
          style={{ top: overlayTop }}
          aria-label="Close menu"
          onClick={() => setMenuOpen(false)}
        />
      ) : null}

      <div
        ref={topBarRef}
        className={cn(
          "relative z-[70] mx-auto flex max-w-7xl items-center justify-between gap-3 bg-brand-card px-4 py-3 sm:px-6 lg:gap-6 lg:py-4",
          menuOpen && "md:bg-transparent",
        )}
      >
        <div className="flex min-w-0 flex-1 items-center gap-1 md:flex-initial">
          <button
            type="button"
            className={cn(
              "inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-brand-text",
              "hover:bg-brand-muted/60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary md:hidden",
            )}
            aria-expanded={menuOpen}
            aria-controls="mobile-main-nav"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            onClick={() => setMenuOpen((open) => !open)}
          >
            <MenuIcon open={menuOpen} />
          </button>
          <Link
            href="/"
            className="min-w-0 max-w-[min(100%,14rem)] shrink rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary sm:max-w-[16rem] md:max-w-[18rem]"
          >
            <Image
              src={siteConfig.headerLogoSrc}
              alt={siteConfig.logoAlt}
              width={siteConfig.headerLogoWidth}
              height={siteConfig.headerLogoHeight}
              className="h-7 w-auto object-contain object-left sm:h-8 md:h-9"
              sizes="(max-width: 640px) 168px, (max-width: 1024px) 200px, 224px"
              priority
            />
          </Link>
        </div>

        <nav aria-label="Storefront" className="hidden md:block">
          <CustomerMainNav categories={categories} layout="row" />
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <div className="md:hidden">
            <HeaderSearch
              collapsible
              onAfterSubmit={() => setMenuOpen(false)}
            />
          </div>
          <div className="hidden md:block">
            <HeaderSearch />
          </div>
          <CartLink className="shrink-0" />
        </div>
      </div>

      {menuOpen ? (
        <nav
          id="mobile-main-nav"
          aria-label="Storefront"
          className={cn(
            "absolute inset-x-0 top-full z-[65] border-b border-brand-border bg-brand-card px-4 py-3 shadow-brand-soft md:hidden",
            "max-h-[min(70vh,calc(100dvh-3.5rem))] overflow-y-auto sm:px-6",
          )}
        >
          <CustomerMainNav
            categories={categories}
            layout="column"
            onNavigate={() => setMenuOpen(false)}
          />
        </nav>
      ) : null}
    </header>
  );
}