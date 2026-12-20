import {
  assertHeroBannerAspect,
  heroBannerMaxDimension,
  type HeroBannerImageVariant,
} from "@/lib/images/hero-banner-spec";
import {
  PRODUCT_IMAGE_MAX_BYTES,
  PRODUCT_IMAGE_MAX_DIMENSION,
} from "@/lib/images/limits";

const ALLOWED = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);

function scaledDimensions(width: number, height: number, maxDim: number) {
  const scale = Math.min(1, maxDim / width, maxDim / height);
  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
  };
}

function outputMime(file: File): string {
  if (file.type === "image/png") return "image/webp";
  return "image/jpeg";
}

function outputName(originalName: string, mime: string): string {
  const base = originalName.replace(/\.[^.]+$/, "") || "product-image";
  const ext = mime === "image/webp" ? "webp" : "jpg";
  return `${base}.${ext}`;
}

async function canvasToBlob(
  canvas: HTMLCanvasElement,
  mime: string,
  quality: number,
): Promise<Blob> {
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, mime, quality),
  );
  if (!blob) throw new Error("Could not compress image.");
  return blob;
}

async function encodeUnderLimit(
  bitmap: ImageBitmap,
  mime: string,
  initialWidth: number,
  initialHeight: number,
): Promise<Blob> {
  let width = initialWidth;
  let height = initialHeight;
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Could not process image.");

  for (let dimPass = 0; dimPass < 6; dimPass++) {
    canvas.width = width;
    canvas.height = height;
    ctx.drawImage(bitmap, 0, 0, width, height);

    let quality = 0.9;
    for (let qPass = 0; qPass < 10; qPass++) {
      const blob = await canvasToBlob(canvas, mime, quality);
      if (blob.size <= PRODUCT_IMAGE_MAX_BYTES) return blob;
      quality -= 0.08;
      if (quality < 0.4) break;
    }

    width = Math.max(1, Math.round(width * 0.82));
    height = Math.max(1, Math.round(height * 0.82));
  }

  throw new Error(
    "Image is still too large after compression. Use a smaller or simpler photo.",
  );
}

/**
 * Resizes and re-encodes photos before Server Action upload so they stay within the 3 MB limit.
 */
export async function prepareProductImageForUpload(file: File): Promise<File> {
  if (!ALLOWED.has(file.type)) {
    throw new Error("Only JPEG, PNG, WebP, or GIF images are allowed.");
  }

  const bitmap = await createImageBitmap(file);
  try {
    const { width, height } = scaledDimensions(
      bitmap.width,
      bitmap.height,
      PRODUCT_IMAGE_MAX_DIMENSION,
    );

    const fitsSize = file.size <= PRODUCT_IMAGE_MAX_BYTES;
    const fitsDimensions =
      bitmap.width <= PRODUCT_IMAGE_MAX_DIMENSION &&
      bitmap.height <= PRODUCT_IMAGE_MAX_DIMENSION;

    if (fitsSize && fitsDimensions && file.type !== "image/gif") {
      return file;
    }

    const mime = outputMime(file);
    const blob = await encodeUnderLimit(bitmap, mime, width, height);
    return new File([blob], outputName(file.name, mime), {
      type: mime,
      lastModified: Date.now(),
    });
  } finally {
    bitmap.close();
  }
}

/**
 * Validates hero aspect ratio and resizes before ImageKit upload (desktop 16:9, mobile 4:5).
 */
export async function prepareHeroBannerImageForUpload(
  file: File,
  variant: HeroBannerImageVariant,
): Promise<File> {
  if (!ALLOWED.has(file.type)) {
    throw new Error("Only JPEG, PNG, WebP, or GIF images are allowed.");
  }
  if (file.type === "image/gif") {
    throw new Error("GIF is not supported for hero banners. Use JPEG, PNG, or WebP.");
  }

  const maxDim = heroBannerMaxDimension(variant);
  const bitmap = await createImageBitmap(file);
  try {
    assertHeroBannerAspect(bitmap.width, bitmap.height, variant);

    const { width, height } = scaledDimensions(bitmap.width, bitmap.height, maxDim);

    const fitsSize = file.size <= PRODUCT_IMAGE_MAX_BYTES;
    const fitsDimensions = bitmap.width <= maxDim && bitmap.height <= maxDim;

    if (fitsSize && fitsDimensions) {
      return file;
    }

    const mime = outputMime(file);
    const blob = await encodeUnderLimit(bitmap, mime, width, height);
    return new File([blob], outputName(file.name, mime), {
      type: mime,
      lastModified: Date.now(),
    });
  } finally {
    bitmap.close();
  }
}