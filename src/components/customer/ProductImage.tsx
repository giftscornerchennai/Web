import Image from "next/image";
import { ImageLogoCornerWatermark, ImageWatermark } from "@/components/ui/ImageWatermark";
import { focalObjectPosition, DEFAULT_FOCAL } from "@/lib/images/focal-point";
import { cn } from "@/lib/cn";

type ProductImageProps = {
  src: string | null | undefined;
  alt: string;
  className?: string;
  priority?: boolean;
  sizes?: string;
  focalX?: number;
  focalY?: number;
};

export function ProductImage({
  src,
  alt,
  className,
  priority = false,
  sizes = "(max-width: 768px) 100vw, 33vw",
  focalX = DEFAULT_FOCAL,
  focalY = DEFAULT_FOCAL,
}: ProductImageProps) {
  if (!src) {
    return (
      <div
        className={cn(
          "flex items-center justify-center bg-brand-muted text-sm text-brand-text-muted",
          className,
        )}
        aria-hidden
      >
        No image
      </div>
    );
  }

  return (
    <div className="relative h-full w-full">
      <Image
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        priority={priority}
        className={cn("object-cover", className)}
        style={{ objectPosition: focalObjectPosition(focalX, focalY) }}
      />
      <ImageWatermark />
      <ImageLogoCornerWatermark />
    </div>
  );
}