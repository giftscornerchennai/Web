import "server-only";

import { PRODUCT_IMAGE_MAX_BYTES } from "@/lib/images/limits";

const ALLOWED = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);

export type ImageKitServerConfig = {
  publicKey: string;
  privateKey: string;
  urlEndpoint: string;
};

export function getImageKitServerConfig(): ImageKitServerConfig | null {
  const publicKey = process.env.IMAGEKIT_PUBLIC_KEY?.trim();
  const privateKey = process.env.IMAGEKIT_PRIVATE_KEY?.trim();
  const urlEndpoint = process.env.IMAGEKIT_URL_ENDPOINT?.trim();
  if (!publicKey || !privateKey || !urlEndpoint) return null;
  return { publicKey, privateKey, urlEndpoint };
}

export function assertImageFile(file: File): void {
  if (!ALLOWED.has(file.type)) {
    throw new Error("Only JPEG, PNG, WebP, or GIF images are allowed.");
  }
  if (file.size > PRODUCT_IMAGE_MAX_BYTES) {
    throw new Error("Image must be 3 MB or smaller.");
  }
}

export async function uploadImageToImageKit(
  file: File,
  folder: string,
): Promise<{ url: string; fileId: string; name: string }> {
  const config = getImageKitServerConfig();
  if (!config) {
    throw new Error(
      "ImageKit is not configured. Set IMAGEKIT_PUBLIC_KEY, IMAGEKIT_PRIVATE_KEY, and IMAGEKIT_URL_ENDPOINT in .env.local.",
    );
  }

  assertImageFile(file);

  const body = new FormData();
  body.append("file", file);
  body.append("fileName", file.name);
  body.append("folder", folder);
  body.append("useUniqueFileName", "true");

  const basic = Buffer.from(`${config.privateKey}:`).toString("base64");
  const response = await fetch("https://upload.imagekit.io/api/v1/files/upload", {
    method: "POST",
    headers: {
      Authorization: `Basic ${basic}`,
    },
    body,
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`ImageKit upload failed (${response.status}). ${text.slice(0, 200)}`);
  }

  const json = (await response.json()) as {
    url: string;
    fileId: string;
    name: string;
  };
  return { url: json.url, fileId: json.fileId, name: json.name };
}