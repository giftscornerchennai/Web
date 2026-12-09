"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { HeroBanner } from "@/types/catalog";
import { resolveHeroBannerHref } from "@/lib/hero-banner/destination";
import { cn } from "@/lib/cn";

const AUTO_MS = 5000;

type HeroCarouselProps = {
  banners: HeroBanner[];
};

function BannerSlideLink({
  banner,
  active,
  children,
}: {
  banner: HeroBanner;
  active: boolean;
  children: React.ReactNode;
}) {
  const href = active ? resolveHeroBannerHref(banner) : null;
  if (!href) return <>{children}</>;

  const label = `Open banner: ${banner.title}`;
  if (href.startsWith("http")) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="absolute inset-0 z-[1] block focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary"
        aria-label={label}
      >
        {children}
      </a>
    );
  }

  return (
    <Link
      href={href}
      className="absolute inset-0 z-[1] block focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary"
      aria-label={label}
    >
      {children}
    </Link>
  );
}

export function HeroCarousel({ banners }: HeroCarouselProps) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const count = banners.length;
  const multi = count > 1;

  const go = useCallback(
    (next: number) => {
      if (count === 0) return;
      setIndex((next + count) % count);
    },
    [count],
  );

  useEffect(() => {
    if (!multi || paused) return;
    const id = window.setInterval(() => go(index + 1), AUTO_MS);
    return () => window.clearInterval(id);
  }, [index, multi, paused, go]);

  if (count === 0) return null;

  return (
    <section
      className="relative border-b border-brand-border"
      aria-roledescription="carousel"
      aria-label="Homepage hero banners"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div
        className="relative w-full aspect-[4/5] overflow-hidden bg-brand-muted md:aspect-[21/9]"
        onTouchStart={(e) => {
          touchStartX.current = e.touches[0]?.clientX ?? null;
        }}
        onTouchEnd={(e) => {
          if (touchStartX.current == null || !multi) return;
          const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
          const delta = endX - touchStartX.current;
          if (Math.abs(delta) > 48) {
            go(delta > 0 ? index - 1 : index + 1);
          }
          touchStartX.current = null;
        }}
      >
        {banners.map((banner, i) => {
          const active = i === index;
          const alt = banner.title;
          const imageBlock = (
            <>
              <div className="absolute inset-0 md:hidden">
                <Image
                  src={banner.mobileImageUrl ?? banner.desktopImageUrl}
                  alt={alt}
                  fill
                  priority={i === 0}
                  sizes="100vw"
                  className="object-contain object-center"
                />
              </div>
              <div className="absolute inset-0 hidden md:block">
                <Image
                  src={banner.desktopImageUrl}
                  alt={alt}
                  fill
                  priority={i === 0}
                  sizes="100vw"
                  className="object-contain object-center"
                />
              </div>
            </>
          );

          return (
            <div
              key={banner.id}
              className={cn(
                "absolute inset-0 transition-opacity duration-700 ease-in-out",
                active ? "opacity-100" : "pointer-events-none opacity-0",
              )}
              aria-hidden={!active}
            >
              {resolveHeroBannerHref(banner) && active ? (
                <BannerSlideLink banner={banner} active={active}>
                  {imageBlock}
                </BannerSlideLink>
              ) : (
                imageBlock
              )}
            </div>
          );
        })}

        {multi ? (
          <>
            <button
              type="button"
              className="absolute left-3 top-1/2 z-20 -translate-y-1/2 rounded-full bg-brand-card/90 p-2 shadow-brand-soft hover:bg-brand-card"
              aria-label="Previous banner"
              onClick={() => go(index - 1)}
            >
              ←
            </button>
            <button
              type="button"
              className="absolute right-3 top-1/2 z-20 -translate-y-1/2 rounded-full bg-brand-card/90 p-2 shadow-brand-soft hover:bg-brand-card"
              aria-label="Next banner"
              onClick={() => go(index + 1)}
            >
              →
            </button>
            <div
              className="absolute bottom-4 left-1/2 z-20 flex -translate-x-1/2 gap-2"
              role="tablist"
              aria-label="Banner pagination"
            >
              {banners.map((b, i) => (
                <button
                  key={b.id}
                  type="button"
                  role="tab"
                  aria-selected={i === index}
                  aria-label={`Banner ${i + 1}: ${b.title}`}
                  className={cn(
                    "h-2.5 w-2.5 rounded-full transition-colors",
                    i === index ? "bg-brand-secondary" : "bg-white/50",
                  )}
                  onClick={() => go(i)}
                />
              ))}
            </div>
          </>
        ) : null}
      </div>
    </section>
  );
}