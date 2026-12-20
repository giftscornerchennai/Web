import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import type { AdminProductGroup } from "@/lib/admin/build-product-groups";
import {
  AdminProductTableRows,
  adminProductTableHead,
} from "@/components/admin/AdminProductTableRows";

type AdminProductsGroupedListProps = {
  groups: AdminProductGroup[];
};

export function AdminProductsGroupedList({ groups }: AdminProductsGroupedListProps) {
  if (groups.length === 0) {
    return (
      <Card padding="none" className="overflow-x-auto">
        <table className="w-full min-w-[40rem] text-left text-sm">
          {adminProductTableHead()}
          <tbody>
            <AdminProductTableRows products={[]} emptyMessage="No products match your filters." />
          </tbody>
        </table>
      </Card>
    );
  }

  return (
    <div className="space-y-8">
      {groups.map((group) => {
        const key = group.category?.id ?? "uncategorized";
        const title = group.category?.name ?? "Uncategorized";
        const addHref = group.category
          ? `/products/new?categoryId=${encodeURIComponent(group.category.id)}`
          : "/products/new";

        return (
          <section key={key} aria-labelledby={`product-group-${key}`}>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
              <h2 id={`product-group-${key}`} className="text-lg font-semibold text-brand-text">
                {title}
                <span className="ml-2 text-sm font-normal text-caption">
                  ({group.products.length})
                </span>
              </h2>
              {group.category ? (
                <Link href={addHref}>
                  <Button type="button" size="sm">
                    Add product
                  </Button>
                </Link>
              ) : null}
            </div>
            <Card padding="none" className="overflow-x-auto">
              <table className="w-full min-w-[40rem] text-left text-sm">
                {adminProductTableHead()}
                <tbody>
                  <AdminProductTableRows products={group.products} />
                </tbody>
              </table>
            </Card>
          </section>
        );
      })}
    </div>
  );
}