import { Suspense } from "react";
import { LoadingState } from "@/components/ui/LoadingState";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { AdminProductsFlatTable } from "@/components/admin/AdminProductsFlatTable";
import { AdminProductsGroupedList } from "@/components/admin/AdminProductsGroupedList";
import { ProductListFilters } from "@/components/admin/ProductListFilters";
import { adminListCategories } from "@/services/admin/category.service";
import {
  adminListProducts,
  adminListProductsForGroupedView,
} from "@/services/admin/product.service";

type PageProps = {
  searchParams: Promise<{ q?: string; categoryId?: string; published?: string }>;
};

export default async function AdminProductsPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const published =
    params.published === "published"
      ? "published"
      : params.published === "draft"
        ? "draft"
        : "all";

  const listOptions = {
    search: params.q,
    categoryId: params.categoryId,
    published,
  } as const;

  const useGroupedList = !params.q?.trim();

  let categories: Awaited<ReturnType<typeof adminListCategories>> = [];
  let flatProducts: Awaited<ReturnType<typeof adminListProducts>> = [];
  let groupedView: Awaited<ReturnType<typeof adminListProductsForGroupedView>> | null = null;
  let error: string | null = null;

  try {
    categories = await adminListCategories();
    if (useGroupedList) {
      groupedView = await adminListProductsForGroupedView(categories, listOptions);
    } else {
      flatProducts = await adminListProducts(listOptions);
    }
  } catch {
    error = "Could not load products. Check admin login and Milestone 4 RLS.";
  }

  return (
    <main>
      <SectionHeading as="h1" title="Products" className="mb-6" />
      {error ? (
        <p className="mb-4 text-sm text-red-700" role="alert">
          {error}
        </p>
      ) : null}
      <Suspense fallback={<LoadingState label="Loading filters…" />}>
        <ProductListFilters categories={categories} />
      </Suspense>
      {!error && useGroupedList && groupedView ? (
        <AdminProductsGroupedList groups={groupedView.groups} />
      ) : null}
      {!error && !useGroupedList ? <AdminProductsFlatTable products={flatProducts} /> : null}
    </main>
  );
}