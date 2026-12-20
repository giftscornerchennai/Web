import { Card } from "@/components/ui/Card";
import type { ProductRow } from "@/types/database";
import {
  AdminProductTableRows,
  adminProductTableHead,
} from "@/components/admin/AdminProductTableRows";

type AdminProductsFlatTableProps = {
  products: ProductRow[];
};

export function AdminProductsFlatTable({ products }: AdminProductsFlatTableProps) {
  return (
    <Card padding="none" className="overflow-x-auto">
      <table className="w-full min-w-[40rem] text-left text-sm">
        {adminProductTableHead()}
        <tbody>
          <AdminProductTableRows
            products={products}
            emptyMessage="No products match your filters."
          />
        </tbody>
      </table>
    </Card>
  );
}