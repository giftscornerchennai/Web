"use client";

import { clampFocalPercent } from "@/lib/images/focal-point";
import { cn } from "@/lib/cn";

type ProductImageFocalPickerProps = {
  imageSrc: string;
  focalX: number;
  focalY: number;
  onFocalChange: (x: number, y: number) => void;
  className?: string;
};

function setFocalFromPointer(
  event: React.MouseEvent<HTMLButtonElement> | React.TouchEvent<HTMLButtonElement>,
  onFocalChange: (x: number, y: number) => void,
) {
  const target = event.currentTarget;
  const rect = target.getBoundingClientRect();
  const point =
    "touches" in event
      ? event.touches[0] ?? event.changedTouches[0]
      : event;
  if (!point || rect.width <= 0 || rect.height <= 0) return;
  const x = clampFocalPercent(((point.clientX - rect.left) / rect.width) * 100);
  const y = clampFocalPercent(((point.clientY - rect.top) / rect.height) * 100);
  onFocalChange(x, y);
}

function FocalPreviewFrame({
  label,
  aspectClass,
  imageSrc,
  focalX,
  focalY,
  onFocalChange,
}: {
  label: string;
  aspectClass: string;
  imageSrc: string;
  focalX: number;
  focalY: number;
  onFocalChange: (x: number, y: number) => void;
}) {
  const objectPosition = `${focalX}% ${focalY}%`;

  return (
    <div>
      <p className="mb-1.5 text-xs font-medium text-brand-text">{label}</p>
      <button
        type="button"
        className={cn(
          "relative w-full overflow-hidden rounded-md border border-brand-border bg-brand-muted",
          aspectClass,
        )}
        onClick={(e) => setFocalFromPointer(e, onFocalChange)}
        onTouchEnd={(e) => setFocalFromPointer(e, onFocalChange)}
        aria-label={`Set focal point — ${label}`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={imageSrc}
          alt=""
          className="h-full w-full object-cover"
          style={{ objectPosition }}
          draggable={false}
        />
        <span
          className="pointer-events-none absolute z-10 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-brand-primary shadow-md"
          style={{ left: `${focalX}%`, top: `${focalY}%` }}
          aria-hidden
        />
      </button>
    </div>
  );
}

export function ProductImageFocalPicker({
  imageSrc,
  focalX,
  focalY,
  onFocalChange,
  className,
}: ProductImageFocalPickerProps) {
  const x = clampFocalPercent(focalX);
  const y = clampFocalPercent(focalY);

  return (
    <div className={cn("space-y-2", className)}>
      <p className="text-caption text-xs leading-snug">
        Tap or click inside a preview to set the focal point — the area kept in frame on storefront
        cards (mobile 4∶5, desktop 5∶4). Export sharp art up to 2048px; focal only controls
        crop framing.
      </p>
      <div className="grid gap-3 sm:grid-cols-2">
        <FocalPreviewFrame
          label="Storefront card — mobile (4∶5)"
          aspectClass="aspect-[4/5]"
          imageSrc={imageSrc}
          focalX={x}
          focalY={y}
          onFocalChange={onFocalChange}
        />
        <FocalPreviewFrame
          label="Storefront card — desktop (5∶4)"
          aspectClass="aspect-[5/4]"
          imageSrc={imageSrc}
          focalX={x}
          focalY={y}
          onFocalChange={onFocalChange}
        />
      </div>
      <p className="text-caption text-xs tabular-nums">
        Position: {x}% horizontal, {y}% vertical
      </p>
    </div>
  );
}