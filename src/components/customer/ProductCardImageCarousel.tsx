"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { ProductCardImageSlide } from "@/types/catalog";
import { ProductImage } from "@/components/customer/ProductImage";
import { cn } from "@/lib/cn";

const SWIPE_THRESHOLD_PX = 48;
const SWIPE_MAX_VERTICAL_PX = 72;
const CLICK_MOVE_TOLERANCE_PX = 10;
const FINE_POINTER_QUERY = "(hover: hover) and (pointer: fine)";
const WHEEL_COOLDOWN_MS = 450;

function isFinePointerDevice() {
  if (typeof window === "undefined") return false;
  return window.matchMedia(FINE_POINTER_QUERY).matches;
}

type ProductCardImageCarouselProps = {
  slides: ProductCardImageSlide[];
  productName: string;
  sizes: string;
  singleImageClassName?: string;
};

export function ProductCardImageCarousel({
  slides,
  productName,
  sizes,
  singleImageClassName,
}: ProductCardImageCarouselProps) {
  const [index, setIndex] = useState(0);
  const pointerStart = useRef<{ x: number; y: number } | null>(null);
  const swiped = useRef(false);
  const wheelRegionRef = useRef<HTMLDivElement>(null);
  const wheelCooldown = useRef(false);

  const slideCount = slides.length;
  const canSwipe = slideCount > 1;

  const goTo = useCallback(
    (next: number) => {
      setIndex(Math.max(0, Math.min(slideCount - 1, next)));
    },
    [slideCount],
  );

  const goToNext = useCallback(() => {
    setIndex((current) => (current + 1) % slideCount);
  }, [slideCount]);

  const goToPrev = useCallback(() => {
    setIndex((current) => (current - 1 + slideCount) % slideCount);
  }, [slideCount]);

  const onPointerDown = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      if (!canSwipe || event.button !== 0) return;
      pointerStart.current = { x: event.clientX, y: event.clientY };
      swiped.current = false;
      event.currentTarget.setPointerCapture(event.pointerId);
    },
    [canSwipe],
  );

  const onPointerUp = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      if (!canSwipe || !pointerStart.current) return;

      const dx = event.clientX - pointerStart.current.x;
      const dy = Math.abs(event.clientY - pointerStart.current.y);
      pointerStart.current = null;

      if (dy > SWIPE_MAX_VERTICAL_PX && Math.abs(dx) < SWIPE_THRESHOLD_PX) {
        return;
      }

      if (dx <= -SWIPE_THRESHOLD_PX) {
        swiped.current = true;
        goTo(index + 1);
      } else if (dx >= SWIPE_THRESHOLD_PX) {
        swiped.current = true;
        goTo(index - 1);
      } else if (
        isFinePointerDevice() &&
        Math.abs(dx) <= CLICK_MOVE_TOLERANCE_PX &&
        dy <= CLICK_MOVE_TOLERANCE_PX
      ) {
        swiped.current = true;
        goToNext();
      }

      try {
        event.currentTarget.releasePointerCapture(event.pointerId);
      } catch {
        /* capture may already be released */
      }
    },
    [canSwipe, goTo, goToNext, index],
  );

  const onPointerCancel = useCallback(() => {
    pointerStart.current = null;
  }, []);

  useEffect(() => {
    const region = wheelRegionRef.current;
    if (!region || !canSwipe) return;

    const onWheel = (event: WheelEvent) => {
      if (!isFinePointerDevice()) return;
      if (Math.abs(event.deltaX) < Math.abs(event.deltaY)) return;
      if (Math.abs(event.deltaX) < 4) return;
      event.preventDefault();
      if (wheelCooldown.current) return;
      wheelCooldown.current = true;
      if (event.deltaX > 0) goToNext();
      else goToPrev();
      window.setTimeout(() => {
        wheelCooldown.current = false;
      }, WHEEL_COOLDOWN_MS);
    };

    region.addEventListener("wheel", onWheel, { passive: false });
    return () => region.removeEventListener("wheel", onWheel);
  }, [canSwipe, goToNext, goToPrev]);

  if (slideCount === 0) {
    return (
      <ProductImage src={null} alt={productName} sizes={sizes} className={singleImageClassName} />
    );
  }

  if (slideCount === 1) {
    const slide = slides[0]!;
    return (
      <ProductImage
        src={slide.imageUrl}
        alt={slide.altText?.trim() || productName}
        focalX={slide.focalX}
        focalY={slide.focalY}
        sizes={sizes}
        className={singleImageClassName}
      />
    );
  }

  return (
    <div
      className="relative h-full w-full touch-pan-y select-none"
      role="group"
      aria-roledescription="carousel"
      aria-label={`${productName} photos`}
    >
      <div
        ref={wheelRegionRef}
        className={cn(
          "h-full w-full overflow-hidden",
          "[@media(hover:hover)_and_(pointer:fine)]:cursor-pointer",
        )}
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerCancel}
        title="Click or swipe to see more photos"
        onClickCapture={(e) => {
          if (swiped.current) {
            e.preventDefault();
            e.stopPropagation();
            swiped.current = false;
          }
        }}
      >
        <div
          className="flex h-full motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-out"
          style={{ transform: `translate3d(-${index * 100}%, 0, 0)` }}
        >
          {slides.map((slide, i) => (
            <div key={`${slide.imageUrl}-${i}`} className="relative h-full min-w-full shrink-0">
              <ProductImage
                src={slide.imageUrl}
                alt={slide.altText?.trim() || `${productName} photo ${i + 1}`}
                focalX={slide.focalX}
                focalY={slide.focalY}
                sizes={sizes}
              />
            </div>
          ))}
        </div>
      </div>

      <div
        className="pointer-events-none absolute inset-x-0 bottom-2 flex justify-center gap-1.5"
        aria-hidden
      >
        {slides.map((_, i) => (
          <span
            key={i}
            className={cn(
              "h-1.5 rounded-full transition-all",
              i === index ? "w-4 bg-brand-card" : "w-1.5 bg-brand-card/50",
            )}
          />
        ))}
      </div>

      <p className="sr-only" aria-live="polite">
        Image {index + 1} of {slideCount}
      </p>
    </div>
  );
}