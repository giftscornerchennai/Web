export type HeroBannerImageVariant = "desktop" | "mobile";

const ASPECT_TOLERANCE = 0.04;

export const HERO_DESKTOP_MAX_DIMENSION = 1920;
export const HERO_MOBILE_MAX_DIMENSION = 1350;

const SPECS = {
  desktop: {
    targetRatio: 16 / 9,
    helpRecommended: "1920×1080 px (16:9)",
    aspectLabel: "16:9",
  },
  mobile: {
    targetRatio: 4 / 5,
    helpRecommended: "800×1200 or 1080×1350 px (4:5)",
    aspectLabel: "4:5",
  },
} as const;

export function heroBannerHelpText(variant: HeroBannerImageVariant): string {
  const spec = SPECS[variant];
  return `Recommended: ${spec.helpRecommended}. JPEG, PNG, or WebP. Max ${variant === "desktop" ? HERO_DESKTOP_MAX_DIMENSION : HERO_MOBILE_MAX_DIMENSION}px on the longest side after upload.`;
}

export function heroBannerMaxDimension(variant: HeroBannerImageVariant): number {
  return variant === "desktop" ? HERO_DESKTOP_MAX_DIMENSION : HERO_MOBILE_MAX_DIMENSION;
}

export function assertHeroBannerAspect(
  width: number,
  height: number,
  variant: HeroBannerImageVariant,
): void {
  if (width < 1 || height < 1) {
    throw new Error("Could not read image dimensions.");
  }
  const spec = SPECS[variant];
  const ratio = width / height;
  const delta = Math.abs(ratio - spec.targetRatio) / spec.targetRatio;
  if (delta > ASPECT_TOLERANCE) {
    throw new Error(
      `Image must be ${spec.aspectLabel} (${spec.helpRecommended}). This file is ${width}×${height}.`,
    );
  }
}