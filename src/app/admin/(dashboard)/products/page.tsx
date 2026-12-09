import Link from "next/link";
import { Suspense } from "react";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { LoadingState } from "@/components/ui/LoadingState";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ProductListFilters } from "@/components/admin/ProductListFilters";
import { adminListCategories } from "@/services/admin/category.service";
import { adminListProducts } from "@/services/admin/product.service";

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

  let products: Awaited<ReturnType<typeof adminListProducts>> = [];
  let categories: Awaited<ReturnType<typeof adminListCategories>> = [];
  let error: string | null = null;

  try {
    [products, categories] = await Promise.all([
      adminListProducts({
        search: params.q,
        categoryId: params.categoryId,
        published,
      }),
      adminListCategories(),
    ]);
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
      <Card padding="none" className="overflow-x-auto">
        <table className="w-full min-w-[40rem] text-left text-sm">
          <thead>
            <tr className="border-b border-brand-border text-caption">
              <th className="px-4 py-3 font-medium">Name</th>
              <th className="px-4 py-3 font-medium">Slug</th>
              <th className="px-4 py-3 font-medium">MOQ</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium" />
            </tr>
          </thead>
          <tbody>
            {products.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-10 text-caption">
                  No products match your filters.
                </td>
              </tr>
            ) : (
              products.map((p) => (
                <tr key={p.id} className="border-b border-brand-border/60">
                  <td className="px-4 py-3 font-medium">{p.name}</td>
                  <td className="px-4 py-3 text-caption">{p.slug}</td>
                  <td className="px-4 py-3 tabular-nums">{p.minimum_order_quantity}</td>
                  <td className="px-4 py-3">
                    <Badge variant={p.is_published ? "primary" : "neutral"}>
                      {p.is_published ? "Published" : "Draft"}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link
                      href={`/products/${p.id}/edit`}
                      className="text-brand-primary hover:underline"
                    >
                      Edit
                    </Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </Card>
    </main>
  );
}