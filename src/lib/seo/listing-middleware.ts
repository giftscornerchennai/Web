import { NextResponse, type NextRequest } from "next/server";

function isCatalogueListingPath(pathname: string): boolean {
  if (pathname === "/shop") return true;
  return pathname.startsWith("/category/") && pathname.length > "/category/".length;
}

/**
 * Normalise listing query strings at the edge (page=1, invalid/decimals) before the App Router runs.
 */
export function redirectCatalogueListingUrl(request: NextRequest): NextResponse | null {
  if (!isCatalogueListingPath(request.nextUrl.pathname)) return null;

  const url = request.nextUrl.clone();
  let changed = false;

  const page = url.searchParams.get("page");
  if (page === "1") {
    url.searchParams.delete("page");
    changed = true;
  } else if (page != null && page !== "") {
    const n = Number(page);
    if (!Number.isFinite(n) || n < 1) {
      url.searchParams.delete("page");
      changed = true;
    } else {
      const normalized = String(Math.floor(n));
      if (normalized !== page.trim()) {
        if (Math.floor(n) <= 1) url.searchParams.delete("page");
        else url.searchParams.set("page", normalized);
        changed = true;
      }
    }
  }

  if (!changed) return null;
  return NextResponse.redirect(url, 307);
}