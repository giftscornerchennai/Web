const LIVE_CANONICAL_ORIGIN = "https://www.giftscornerchennai.in";

/**
 * Canonical public origin for SEO (sitemap, metadataBase, JSON-LD).
 * Prefer NEXT_PUBLIC_SITE_URL when the production domain is known.
 * Production builds fall back to the live custom domain (not Netlify preview URLs).
 */
export function getCanonicalSiteUrl(): string {
  const fromSite = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (fromSite) return stripTrailingSlash(fromSite);

  if (process.env.NODE_ENV === "production") {
    const fromCustomer = process.env.NEXT_PUBLIC_CUSTOMER_URL?.trim();
    if (fromCustomer) {
      try {
        const host = new URL(fromCustomer).hostname.toLowerCase();
        if (host === "www.giftscornerchennai.in" || host === "giftscornerchennai.in") {
          return stripTrailingSlash(fromCustomer);
        }
      } catch {
        /* ignore */
      }
    }
    return LIVE_CANONICAL_ORIGIN;
  }

  const fromCustomer = process.env.NEXT_PUBLIC_CUSTOMER_URL?.trim();
  if (fromCustomer) return stripTrailingSlash(fromCustomer);

  return "http://localhost:3000";
}

function stripTrailingSlash(url: string): string {
  return url.replace(/\/+$/, "");
}

export function absoluteUrl(pathname: string): string {
  const base = getCanonicalSiteUrl();
  const raw = pathname.startsWith("/") ? pathname : `/${pathname}`;
  const qIndex = raw.indexOf("?");
  if (qIndex === -1) {
    return `${base}${raw}`;
  }
  const path = raw.slice(0, qIndex);
  const query = raw.slice(qIndex + 1);
  return query ? `${base}${path}?${query}` : `${base}${path}`;
}

/** True when the canonical origin is not localhost (suitable for prod-style canonical tags). */
export function isNonLocalCanonicalOrigin(): boolean {
  try {
    const host = new URL(getCanonicalSiteUrl()).hostname.toLowerCase();
    return host !== "localhost" && host !== "127.0.0.1";
  } catch {
    return false;
  }
}

export function warnSeoSiteUrlConfiguration(): void {
  if (process.env.NEXT_PUBLIC_SITE_URL?.trim()) return;
  const message =
    "[SEO] NEXT_PUBLIC_SITE_URL is not set. Canonical tags are omitted on localhost; sitemap and metadataBase use NEXT_PUBLIC_CUSTOMER_URL until you set the live domain.";
  if (process.env.NODE_ENV === "production") {
    console.warn(message);
  } else {
    console.info(message);
  }
}

/** @deprecated Use warnSeoSiteUrlConfiguration */
export function warnMissingSiteUrlInProduction(): void {
  warnSeoSiteUrlConfiguration();
}