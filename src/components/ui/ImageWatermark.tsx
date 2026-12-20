import Image from "next/image";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/cn";

type ImageWatermarkProps = {
  className?: string;
};

/**
 * Decorative brand overlay for displayed photos (not burned into files).
 * Parent must be `position: relative` with defined size.
 */
export function ImageWatermark({ className }: ImageWatermarkProps) {
  return (
    <div
      aria-hidden
      className={cn(
        "pointer-events-none absolute inset-0 z-[2] flex items-center justify-center overflow-hidden",
        className,
      )}
    >
      <span
        className={cn(
          "max-w-[92%] select-none whitespace-nowrap text-center font-bold uppercase tracking-[0.14em]",
          "text-[clamp(0.45rem,3.8vw,1.15rem)] text-white/30",
          "[text-shadow:0_1px_2px_rgb(0_0_0/0.35)]",
          "rotate-[-22deg] sm:tracking-[0.18em]",
        )}
      >
        {siteConfig.name}
      </span>
    </div>
  );
}

/** Second overlay: brand lockup, bottom-right on product photos. */
export function ImageLogoCornerWatermark({ className }: ImageWatermarkProps) {
  return (
    <div
      aria-hidden
      className={cn(
        "pointer-events-none absolute bottom-1.5 right-1.5 z-[3] max-w-[min(42%,9rem)] sm:bottom-2 sm:right-2",
        className,
      )}
    >
      <Image
        src={siteConfig.productWatermarkLogoSrc}
        alt=""
        width={siteConfig.headerLogoWidth}
        height={siteConfig.headerLogoHeight}
        className="h-5 w-auto opacity-[0.44] drop-shadow-[0_1px_2px_rgba(0,0,0,0.4)] sm:h-[1.375rem]"
        sizes="(max-width: 640px) 96px, 120px"
      />
    </div>
  );
}