import Link from "next/link";
import { Button } from "@/components/ui/Button";

type ProductCreatedBannerProps = {
  categoryId: string;
  categoryName: string;
};

export function ProductCreatedBanner({ categoryId, categoryName }: ProductCreatedBannerProps) {
  const href = `/products/new?categoryId=${encodeURIComponent(categoryId)}`;

  return (
    <p
      className="mb-6 flex flex-wrap items-center gap-3 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-950"
      role="status"
    >
      <span>Product created.</span>
      <Link href={href}>
        <Button type="button" size="sm">
          Add another product in {categoryName}
        </Button>
      </Link>
    </p>
  );
}