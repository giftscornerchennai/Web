const IMAGE_EXT = /\.(jpe?g|png|webp|gif)(\?.*)?$/i;

function normalizePathname(pathname: string): string {
  const decoded = decodeURIComponent(pathname);
  if (!decoded.endsWith("/")) return decoded;
  return decoded.slice(0, -1) || "/";
}

/** True when `imageUrl` is served from the configured ImageKit URL endpoint (SSRF guard). */
export function isAllowedImageKitUrl(imageUrl: string, urlEndpoint: string): boolean {
  let target: URL;
  let endpoint: URL;
  try {
    target = new URL(imageUrl.trim());
    endpoint = new URL(urlEndpoint.trim());
  } catch {
    return false;
  }
  if (target.protocol !== "https:" && target.protocol !== "http:") return false;
  if (endpoint.protocol !== "https:" && endpoint.protocol !== "http:") return false;
  if (target.hostname.toLowerCase() !== endpoint.hostname.toLowerCase()) return false;

  const basePath = normalizePathname(endpoint.pathname);
  const filePath = normalizePathname(target.pathname);
  if (basePath === "/" || basePath === "") return true;
  return filePath === basePath || filePath.startsWith(`${basePath}/`);
}

function sanitizeSlugPart(slug: string): string {
  const cleaned = slug
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return cleaned || "product";
}

export function extensionFromImageUrl(imageUrl: string): string {
  try {
    const pathname = new URL(imageUrl).pathname;
    const match = pathname.match(IMAGE_EXT);
    if (match?.[1]) {
      const ext = match[1].toLowerCase();
      return ext === "jpeg" ? ".jpg" : `.${ext}`;
    }
  } catch {
    /* ignore */
  }
  return ".jpg";
}

export type ProductImageDownloadNameInput = {
  productSlug: string;
  displayOrder: number;
  imageUrl: string;
  isPrimary: boolean;
};

export function productImageDownloadFilename(input: ProductImageDownloadNameInput): string {
  const base = sanitizeSlugPart(input.productSlug);
  const slot = input.isPrimary ? "primary" : String(Math.max(0, input.displayOrder));
  const ext = extensionFromImageUrl(input.imageUrl);
  return `${base}-${slot}${ext}`;
}

/** ASCII `Content-Disposition` attachment filename (safe for header). */
export function attachmentContentDisposition(filename: string): string {
  const ascii = filename.replace(/[^\x20-\x7E]/g, "_").replace(/["\\]/g, "_");
  return `attachment; filename="${ascii}"`;
}