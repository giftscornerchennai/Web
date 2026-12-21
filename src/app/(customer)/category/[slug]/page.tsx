import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Container } from "@/components/ui/Container";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { JsonLd } from "@/components/seo/JsonLd";
import { collectionSeoForSlug } from "@/lib/seo/collections";
import { buildCategoryMetadata, categoryPageIntroFallback } from "@/lib/seo/metadata";
import { breadcrumbJsonLd } from "@/lib/seo/json-ld";
import { getStorefrontCategoriesSafe } from "@/services/storefront.service";
import { EmptyState } from "@/components/ui/EmptyState";
import { CategoryChipsNav } from "@/components/customer/CategoryChipsNav";
import { ProductGrid } from "@/components/customer/ProductGrid";
import { ShopToolbar } from "@/components/customer/ShopToolbar";
import { Pagination } from "@/components/customer/Pagination";
import { PriceSortNotice } from "@/components/customer/PriceSortNotice";
import { ShopLoading } from "@/components/customer/ShopLoading";
import {
  getStorefrontCategoryBySlug,
  getStorefrontProductList,
} from "@/services/storefront.service";

type PageProps = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ q?: string; sort?: string; page?: string }>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const category = await getStorefrontCategoryBySlug(slug);
  if (!category) return { title: "Category", robots: { index: false } };
  return buildCategoryMetadata({
    name: category.name,
    slug: category.slug,
    description: category.description,
    imageUrl: category.imageUrl,
  });
}

function buildQueryString(params: { q?: string; sort?: string; page?: number }) {
  const sp = new URLSearchParams();
  if (params.q) sp.set("q", params.q);
  if (params.sort && params.sort !== "newest") sp.set("sort", params.sort);
  if (params.page && params.page > 1) sp.set("page", String(params.page));
  const s = sp.toString();
  return s ? `?${s}` : "";
}

async function CategoryResults({ params, searchParams }: PageProps) {
  const { slug } = await params;
  const sp = await searchParams;
  const category = await getStorefrontCategoryBySlug(slug);
  if (!category) notFound();

  const q = sp.q?.trim();
  const sort = sp.sort === "price_asc" || sp.sort === "price_desc" ? sp.sort : "newest";
  const page = Math.max(1, Number(sp.page) || 1);
  const basePath = `/category/${slug}`;

  const result = await getStorefrontProductList({
    categorySlug: slug,
    search: q,
    sort,
    page,
  });

  return (
    <>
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
                makeHref={(p) => `${basePath}${buildQueryString({ q, sort, page: p })}`}
              />
            </div>
          </>
        )}
      </div>
    </>
  );
}

export default function CategoryPage(props: PageProps) {
  return (
    <main id="main-content">
      <CategoryPageHeader params={props.params} />
      <Container className="pb-12">
        <Suspense fallback={<ShopLoading />}>
          <CategoryResults {...props} />
        </Suspense>
      </Container>
    </main>
  );
}

async function CategoryPageHeader({ params }: Pick<PageProps, "params">) {
  const { slug } = await params;
  const category = await getStorefrontCategoryBySlug(slug);
  if (!category) notFound();

  const allCategories = await getStorefrontCategoriesSafe();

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
      <h1 className="text-display text-3xl">
        {collectionSeoForSlug(category.slug)?.metaTitle ?? `${category.name} return gifts`}
      </h1>
      <p className="text-lead mt-2 max-w-2xl">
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