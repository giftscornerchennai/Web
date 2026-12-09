import "server-only";

/**
 * ImageKit integration stub — uploads and signing arrive in Phase 2.
 * Product rows already store `image_path` for ImageKit-relative paths.
 */
export type ImageKitConfig = {
  publicKey: string;
  urlEndpoint: string;
};

export function getImageKitConfig(): ImageKitConfig | null {
  const publicKey = process.env.IMAGEKIT_PUBLIC_KEY;
  const urlEndpoint = process.env.IMAGEKIT_URL_ENDPOINT;
  if (!publicKey || !urlEndpoint) return null;
  return { publicKey, urlEndpoint };
}

export function buildImageKitUrl(imagePath: string | null): string | null {
  if (!imagePath) return null;
  const config = getImageKitConfig();
  if (!config) return null;
  const base = config.urlEndpoint.replace(/\/$/, "");
  const path = imagePath.replace(/^\//, "");
  return `${base}/${path}`;
}
