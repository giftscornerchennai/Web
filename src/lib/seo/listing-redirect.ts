import { redirect } from "next/navigation";
import {
  appendPreservedUrlParams,
  buildListingQueryString,
  listingPageNeedsRedirect,
  parseListingSearchParams,
  type ListingSort,
} from "@/lib/seo/listing-params";

/**
 * Redirects invalid `page` values (?page=1, out of range, non-numeric) to the correct crawlable URL.
 */
export function redirectListingPageIfNeeded(input: {
  basePath: string;
  rawSearchParams: Record<string, string | string[] | undefined>;
  totalPages: number;
  q?: string;
  sort: ListingSort;
  effectivePage: number;
}): void {
  const rawPage = input.rawSearchParams.page;
  const rawPageStr = Array.isArray(rawPage) ? rawPage[0] : rawPage;
  const hint = listingPageNeedsRedirect(rawPageStr, input.effectivePage, input.totalPages);
  if (!hint) return;

  const listing = parseListingSearchParams(input.rawSearchParams);
  if (hint.redirectTo === "clean") {
    const href = appendPreservedUrlParams(
      `${input.basePath}${buildListingQueryString({
        q: listing.q,
        sort: listing.sort,
        page: 1,
      })}`,
      input.rawSearchParams,
    );
    redirect(href);
  }

  const href = appendPreservedUrlParams(
    `${input.basePath}${buildListingQueryString({
      q: listing.q,
      sort: listing.sort,
      page: hint.redirectTo,
    })}`,
    input.rawSearchParams,
  );
  redirect(href);
}