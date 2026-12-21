import type { Metadata } from "next";
import { Suspense } from "react";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { EmptyState } from "@/components/ui/EmptyState";
import { ProductGrid } from "@/components/customer/ProductGrid";
import { ShopToolbar } from "@/components/customer/ShopToolbar";
import { Pagination } from "@/components/customer/Pagination";
import { PriceSortNotice } from "@/components/customer/PriceSortNotice";
import { ShopLoading } from "@/components/customer/ShopLoading";
import { getStorefrontProductList, type StorefrontListParams } from "@/services/storefront.service";

import { allProductsLabel } from "@/config/site";
import { allProductsSeoDescription, allProductsSeoTitle } from "@/lib/seo/config";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: allProductsSeoTitle(),
  description: allProductsSeoDescription(),
  pathname: "/shop",
});

type PageProps = {
  searchParams: Promise<{
    q?: string;
    sort?: string;
    page?: string;
  }>;
};

function parseSort(raw?: string): StorefrontListParams["sort"] {
  if (raw === "price_asc" || raw === "price_desc" || raw === "newest") return raw;
  return "newest";
}

function buildQueryString(params: { q?: string; sort?: string; page?: number }) {
  const sp = new URLSearchParams();
  if (params.q) sp.set("q", params.q);
  if (params.sort && params.sort !== "newest") sp.set("sort", params.sort);
  if (params.page && params.page > 1) sp.set("page", String(params.page));
  const s = sp.toString();
  return s ? `?${s}` : "";
}

async function ShopResults({ searchParams }: PageProps) {
  const params = await searchParams;
  const q = params.q?.trim();
  const sort = parseSort(params.sort);
  const page = Math.max(1, Number(params.page) || 1);

  const result = await getStorefrontProductList({ search: q, sort, page });

  return (
    <>
      <ShopToolbar basePath="/shop" initialSearch={q} initialSort={sort ?? "newest"} />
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
          makeHref={(p) => `/shop${buildQueryString({ q, sort, page: p })}`}
        />
      </div>
    </>
  );
}

export default function ShopPage(props: PageProps) {
  return (
    <main id="main-content">
      <Container className="py-10 sm:py-12">
        <SectionHeading
          title={allProductsLabel}
          description="Published return gifts—prices shown per piece where tiers are configured."
        />
        <Suspense fallback={<ShopLoading />}>
          <ShopResults {...props} />
        </Suspense>
      </Container>
    </main>
  );
}
