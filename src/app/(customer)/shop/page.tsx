import type { Metadata } from "next";
import { connection } from "next/server";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { EmptyState } from "@/components/ui/EmptyState";
import { ProductGrid } from "@/components/customer/ProductGrid";
import { ShopToolbar } from "@/components/customer/ShopToolbar";
import { Pagination } from "@/components/customer/Pagination";
import { PriceSortNotice } from "@/components/customer/PriceSortNotice";
import { getStorefrontProductList, type StorefrontListParams } from "@/services/storefront.service";

import { allProductsLabel } from "@/config/site";
import { allProductsSeoDescription, allProductsSeoTitle } from "@/lib/seo/config";
import { buildShopListingMetadata } from "@/lib/seo/metadata";
import { buildListingQueryString, parseListingSearchParams } from "@/lib/seo/listing-params";
import { redirectListingPageIfNeeded } from "@/lib/seo/listing-redirect";

export const dynamic = "force-dynamic";

type PageProps = {
  searchParams: Promise<{
    q?: string;
    sort?: string;
    page?: string;
    [key: string]: string | string[] | undefined;
  }>;
};

export async function generateMetadata({ searchParams }: PageProps): Promise<Metadata> {
  const sp = await searchParams;
  const listing = parseListingSearchParams(sp);
  return buildShopListingMetadata(listing, {
    title: allProductsSeoTitle(),
    description: allProductsSeoDescription(),
  });
}

function parseSort(raw?: string): StorefrontListParams["sort"] {
  if (raw === "price_asc" || raw === "price_desc" || raw === "newest") return raw;
  return "newest";
}

export default async function ShopPage({ searchParams }: PageProps) {
  await connection();
  const sp = await searchParams;
  const listing = parseListingSearchParams(sp);
  const q = listing.q;
  const sort = parseSort(listing.sort);
  const page = listing.page;
  const basePath = "/shop";

  const result = await getStorefrontProductList({ search: q, sort, page });

  redirectListingPageIfNeeded({
    basePath,
    rawSearchParams: sp,
    totalPages: result.totalPages,
    q,
    sort: listing.sort,
    effectivePage: result.page,
  });

  return (
    <main id="main-content">
      <Container className="py-10 sm:py-12">
        <SectionHeading
          title={allProductsLabel}
          description="Published return gifts—prices shown per piece where tiers are configured."
        />
        <ShopToolbar basePath={basePath} initialSearch={q} initialSort={sort ?? "newest"} />
        <div className="mt-8">
          {result.items.length === 0 ? (
            <EmptyState
              title={q ? "No products match your search" : "No published products yet"}
              description={
                q
                  ? "Try another keyword or browse all products."
                  : "Products marked published in admin will appear here."
              }
            />
          ) : (
            <>
              <PriceSortNotice show={result.priceSortCapped} />
              <p className="text-caption mb-4 text-sm">
                Showing {(result.page - 1) * result.pageSize + 1}–
                {Math.min(result.page * result.pageSize, result.total)} of {result.total}
              </p>
              <ProductGrid products={result.items} />
            </>
          )}
        </div>
        <div className="mt-10">
          <Pagination
            page={result.page}
            totalPages={result.totalPages}
            makeHref={(p) =>
              `${basePath}${buildListingQueryString({ q, sort: listing.sort, page: p })}`
            }
          />
        </div>
      </Container>
    </main>
  );
}