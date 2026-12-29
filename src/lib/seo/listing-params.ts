/** Catalogue list URLs: pagination, search, sort — shared SEO + link building. */

export type ListingSort = "newest" | "price_asc" | "price_desc";

export type ParsedListingParams = {
  q?: string;
  sort: ListingSort;
  page: number;
};

/** Managed by listing SEO helpers; not copied by {@link appendPreservedUrlParams}. */
export const LISTING_QUERY_KEYS = new Set(["page", "q", "sort"]);

const TRACKING_KEYS = new Set([
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_term",
  "utm_content",
  "utm_id",
  "gclid",
  "fbclid",
  "msclkid",
  "mc_cid",
  "mc_eid",
]);

export function parseListingSort(raw?: string | null): ListingSort {
  if (raw === "price_asc" || raw === "price_desc" || raw === "newest") return raw;
  return "newest";
}

export function parseListingPage(raw?: string | null): number {
  if (raw == null || raw === "") return 1;
  const n = Number(raw);
  if (!Number.isFinite(n) || n < 1) return 1;
  return Math.floor(n);
}

type RawSearchParams = Record<string, string | string[] | undefined> | URLSearchParams;

function readParam(sp: RawSearchParams, key: string): string | undefined {
  if (sp instanceof URLSearchParams) {
    const v = sp.get(key);
    return v ?? undefined;
  }
  const v = sp[key];
  if (Array.isArray(v)) return v[0];
  return v;
}

/** Parse listing params; drops tracking parameters. */
export function parseListingSearchParams(sp: RawSearchParams): ParsedListingParams {
  const q = readParam(sp, "q")?.trim() || undefined;
  const sort = parseListingSort(readParam(sp, "sort"));
  const page = parseListingPage(readParam(sp, "page"));
  for (const key of TRACKING_KEYS) {
    if (readParam(sp, key)) {
      /* ignored for listing state */
    }
  }
  return { q, sort, page };
}

/** Crawlable pagination/sort links (excludes tracking params; omits default sort). */
export function buildListingQueryString(params: {
  q?: string;
  sort?: ListingSort;
  page?: number;
}): string {
  const sp = new URLSearchParams();
  if (params.q) sp.set("q", params.q);
  if (params.sort && params.sort !== "newest") sp.set("sort", params.sort);
  if (params.page && params.page > 1) sp.set("page", String(params.page));
  const s = sp.toString();
  return s ? `?${s}` : "";
}

/**
 * Re-attach campaign / attribution params (and other non-listing keys) after a listing redirect.
 * Canonical and sitemap URLs must not use this — they never include tracking params.
 */
export function appendPreservedUrlParams(
  href: string,
  raw: Record<string, string | string[] | undefined>,
): string {
  const qIndex = href.indexOf("?");
  const path = qIndex === -1 ? href : href.slice(0, qIndex);
  const merged = new URLSearchParams(qIndex === -1 ? "" : href.slice(qIndex + 1));

  for (const [key, val] of Object.entries(raw)) {
    if (LISTING_QUERY_KEYS.has(key)) continue;
    if (Array.isArray(val)) {
      for (const v of val) {
        if (v !== "") merged.append(key, v);
      }
    } else if (val != null && val !== "") {
      merged.set(key, val);
    }
  }

  const s = merged.toString();
  return s ? `${path}?${s}` : path;
}

/**
 * Canonical path for indexable listings: no search, no sort, page 1 without query.
 * Search pages use this as consolidator while robots noindex is set.
 */
export function buildListingCanonicalPath(
  basePath: string,
  params: Pick<ParsedListingParams, "page">,
): string {
  if (params.page > 1) {
    return `${basePath}?page=${params.page}`;
  }
  return basePath;
}

export function shouldNoindexListing(params: Pick<ParsedListingParams, "q">): boolean {
  return Boolean(params.q?.trim());
}

/** Clamp page when the requested page is beyond the last page. */
export function clampListingPage(requestedPage: number, totalPages: number): number {
  if (totalPages <= 0) return 1;
  if (requestedPage > totalPages) return totalPages;
  return Math.max(1, requestedPage);
}

export function listingPageNeedsRedirect(
  rawPageParam: string | undefined,
  parsedPage: number,
  totalPages: number,
): { redirectTo: number | "clean" } | null {
  if (rawPageParam === "1") {
    return { redirectTo: "clean" };
  }

  const trimmed = rawPageParam?.trim();
  if (trimmed != null && trimmed !== "") {
    const n = Number(trimmed);
    if (!Number.isFinite(n) || n < 1) {
      return { redirectTo: "clean" };
    }
    const normalized = String(parsedPage);
    if (trimmed !== normalized) {
      if (totalPages > 0 && parsedPage > totalPages) {
        return { redirectTo: totalPages };
      }
      if (parsedPage > 1) {
        return { redirectTo: parsedPage };
      }
      return { redirectTo: "clean" };
    }
  }

  if (totalPages > 0 && parsedPage > totalPages) {
    return { redirectTo: totalPages };
  }
  if (parsedPage > 1 && totalPages === 0) {
    return { redirectTo: "clean" };
  }
  return null;
}