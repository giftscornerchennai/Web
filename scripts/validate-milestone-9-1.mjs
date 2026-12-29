/**
 * Milestone 9.1 pre-deploy checks (listing SEO helpers + redirect simulation).
 * Run: node scripts/validate-milestone-9-1.mjs
 */
import {
  appendPreservedUrlParams,
  buildListingCanonicalPath,
  buildListingQueryString,
  listingPageNeedsRedirect,
  parseListingSearchParams,
  shouldNoindexListing,
} from "../src/lib/seo/listing-params.ts";

let failed = 0;

function assert(cond, msg) {
  if (!cond) {
    console.error("FAIL:", msg);
    failed += 1;
  }
}

function redirectTarget(basePath, sp, totalPages, effectivePage) {
  const listing = parseListingSearchParams(sp);
  const raw = sp.page;
  const rawStr = Array.isArray(raw) ? raw[0] : raw;
  const hint = listingPageNeedsRedirect(rawStr, effectivePage, totalPages);
  if (!hint) return null;
  if (hint.redirectTo === "clean") {
    return `${basePath}${buildListingQueryString({ q: listing.q, sort: listing.sort, page: 1 })}`;
  }
  return `${basePath}${buildListingQueryString({
    q: listing.q,
    sort: listing.sort,
    page: hint.redirectTo,
  })}`;
}

// --- noindex + canonical ---
const searchP2 = parseListingSearchParams({ q: "steel", page: "2" });
assert(shouldNoindexListing(searchP2), "q+page should noindex");
assert(
  buildListingCanonicalPath("/shop", searchP2) === "/shop?page=2",
  "q+page canonical keeps page",
);

const sortP2 = parseListingSearchParams({ sort: "price_asc", page: "2" });
assert(!shouldNoindexListing(sortP2), "sort page should index");
assert(
  buildListingCanonicalPath("/shop", sortP2) === "/shop?page=2",
  "sorted pagination canonical drops sort only",
);

// --- page parsing edge cases ---
assert(parseListingSearchParams({ page: "-3" }).page === 1, "negative -> page 1");
assert(parseListingSearchParams({ page: "2.9" }).page === 2, "decimal floors");
assert(parseListingSearchParams({ page: "0" }).page === 1, "zero -> 1");

// --- redirect targets (no loop: second pass null) ---
const cases = [
  { sp: { page: "1" }, total: 5, eff: 1, expect: "/shop" },
  { sp: { page: "2.7" }, total: 5, eff: 2, expect: "/shop?page=2" },
  { sp: { page: "99" }, total: 5, eff: 99, expect: "/shop?page=5" },
  { sp: { page: "abc" }, total: 5, eff: 1, expect: "/shop" },
  { sp: { q: "x", page: "2" }, total: 0, eff: 2, expect: "/shop?q=x" },
  { sp: { page: "2" }, total: 0, eff: 2, expect: "/shop" },
];

for (const c of cases) {
  const href = redirectTarget("/shop", c.sp, c.total, c.eff);
  assert(href === c.expect, `redirect ${JSON.stringify(c.sp)} -> ${href} expected ${c.expect}`);
  if (href) {
    const sp2 = Object.fromEntries(new URLSearchParams(href.split("?")[1] ?? ""));
    const eff2 =
      c.total > 0
        ? Math.min(parseListingSearchParams({ ...c.sp, ...sp2 }).page, c.total)
        : 1;
    const raw2 = sp2.page;
    const loop = listingPageNeedsRedirect(raw2, eff2, c.total);
    assert(loop === null, `redirect loop risk for ${href}`);
  }
}

// --- attribution preserved on pagination redirects ---
const withUtm = appendPreservedUrlParams("/shop?page=2", {
  page: "2.9",
  utm_source: "google",
  gclid: "abc",
});
assert(
  withUtm === "/shop?page=2&utm_source=google&gclid=abc",
  "redirect href preserves campaign params",
);
assert(
  buildListingCanonicalPath("/shop", { page: 2 }) === "/shop?page=2",
  "canonical still omits tracking",
);

// --- sitemap ordering note (code inspection): display_order + created_at + id in repository ---

if (failed === 0) {
  console.log("PASS: Milestone 9.1 listing helper validation (%s checks).", cases.length + 8);
} else {
  console.error("FAIL: %s check(s) failed.", failed);
  process.exit(1);
}