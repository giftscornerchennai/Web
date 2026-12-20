import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import type { ProductRow } from "@/types/database";

type AdminProductTableRowsProps = {
  products: ProductRow[];
  emptyMessage?: string;
};

export function AdminProductTableRows({
  products,
  emptyMessage = "No products in this group.",
}: AdminProductTableRowsProps) {
  if (products.length === 0) {
    return (
      <tr>
        <td colSpan={5} className="px-4 py-10 text-caption">
          {emptyMessage}
        </td>
      </tr>
    );
  }

  return (
    <>
      {products.map((p) => (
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
            <Link href={`/products/${p.id}/edit`} className="text-brand-primary hover:underline">
              Edit
            </Link>
          </td>
        </tr>
      ))}
    </>
  );
}

export function adminProductTableHead() {
  return (
    <thead>
      <tr className="border-b border-brand-border text-caption">
        <th className="px-4 py-3 font-medium">Name</th>
        <th className="px-4 py-3 font-medium">Slug</th>
        <th className="px-4 py-3 font-medium">MOQ</th>
        <th className="px-4 py-3 font-medium">Status</th>
        <th className="px-4 py-3 font-medium" />
      </tr>
    </thead>
  );
}