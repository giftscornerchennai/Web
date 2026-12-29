import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Container } from "@/components/ui/Container";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { JsonLd } from "@/components/seo/JsonLd";
import { CategoryPageHeading } from "@/components/customer/CategoryPageHeading";
import {
  buildCategoryListingMetadata,
  categoryPageIntroFallback,
} from "@/lib/seo/metadata";
import { buildListingQueryString, parseListingSearchParams } from "@/lib/seo/listing-params";
import { redirectListingPageIfNeeded } from "@/lib/seo/listing-redirect";
import { breadcrumbJsonLd } from "@/lib/seo/json-ld";
import { getStorefrontCategoriesSafe } from "@/services/storefront.service";
import { EmptyState } from "@/components/ui/EmptyState";
import { CategoryChipsNav } from "@/components/customer/CategoryChipsNav";
import { ProductGrid } from "@/components/customer/ProductGrid";
import { ShopToolbar } from "@/components/customer/ShopToolbar";
import { Pagination } from "@/components/customer/Pagination";
import { PriceSortNotice } from "@/components/customer/PriceSortNotice";
import {
  getStorefrontCategoryBySlug,
  getStorefrontProductList,
} from "@/services/storefront.service";
import type { Category } from "@/types/catalog";

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{
    q?: string;
    sort?: string;
    page?: string;
    [key: string]: string | string[] | undefined;
  }>;
};

export async function generateMetadata({ params, searchParams }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const sp = await searchParams;
  const category = await getStorefrontCategoryBySlug(slug);
  if (!category) {
    return {
      title: "Page not found",
      robots: { index: false, follow: true },
    };
  }
  const listing = parseListingSearchParams(sp);
  return buildCategoryListingMetadata(
    {
      name: category.name,
      slug: category.slug,
      description: category.description,
      imageUrl: category.imageUrl,
    },
    listing,
  );
}

function CategoryPageHeader({
  category,
  allCategories,
}: {
  category: Category;
  allCategories: Category[];
}) {
  const breadcrumbItems = [
    { label: "Home", href: "/" },
    { label: "Categories", href: "/categories" },
    { label: category.name },
  ];

  const breadcrumbSchema = breadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Categories", path: "/categories" },
    { name: category.name, path: `/category/${category.slug}` },
  ]);

  return (
    <>
      <JsonLd data={breadcrumbSchema} />
      <Container className="pb-6 pt-10 sm:pt-12">
        <Breadcrumbs items={breadcrumbItems} className="mb-4" />
        <CategoryPageHeading name={category.name} slug={category.slug} />
        <p className="text-caption mt-2 max-w-2xl text-sm leading-relaxed sm:text-base">
          {categoryPageIntroFallback({
            name: category.name,
            slug: category.slug,
            description: category.description,
          })}
        </p>
        {allCategories.length > 0 ? (
          <CategoryChipsNav
            categories={allCategories.map((c) => ({
              id: c.id,
              name: c.name,
              slug: c.slug,
            }))}
            currentSlug={category.slug}
            className="mt-6"
          />
        ) : null}
      </Container>
    </>
  );
}

export default async function CategoryPage({ params, searchParams }: PageProps) {
  const { slug } = await params;
  const sp = await searchParams;
  const category = await getStorefrontCategoryBySlug(slug);
  if (!category) notFound();

  const listing = parseListingSearchParams(sp);
  const q = listing.q;
  const sort =
    listing.sort === "price_asc" || listing.sort === "price_desc" ? listing.sort : "newest";
  const page = listing.page;
  const basePath = `/category/${slug}`;

  const result = await getStorefrontProductList({
    categorySlug: slug,
    search: q,
    sort,
    page,
  });

  redirectListingPageIfNeeded({
    basePath,
    rawSearchParams: sp,
    totalPages: result.totalPages,
    q,
    sort: listing.sort,
    effectivePage: result.page,
  });

  const allCategories = await getStorefrontCategoriesSafe();

  return (
    <main id="main-content">
      <CategoryPageHeader category={category} allCategories={allCategories} />
      <Container className="pb-12">
        <ShopToolbar
          basePath={basePath}
          initialSearch={q}
          initialSort={sort}
          categorySlug={slug}
        />
        <div className="mt-8">
          {result.items.length === 0 ? (
            <EmptyState
              title="No products in this category yet"
              description="Link products to this category in admin or check back soon."
            />
          ) : (
            <>
              <PriceSortNotice show={result.priceSortCapped} />
              <ProductGrid products={result.items} />
              <div className="mt-10">
                <Pagination
                  page={result.page}
                  totalPages={result.totalPages}
                  makeHref={(p) =>
                    `${basePath}${buildListingQueryString({ q, sort: listing.sort, page: p })}`
                  }
                />
              </div>
            </>
          )}
        </div>
      </Container>
    </main>
  );
}