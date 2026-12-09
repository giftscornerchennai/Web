import Link from "next/link";
import type { ProductListItem } from "@/types/catalog";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { formatPrice } from "@/lib/format";
import { ProductImage } from "@/components/customer/ProductImage";
import { ProductAddToCartButton } from "@/components/customer/ProductAddToCartButton";

type ProductCardProps = {
  product: ProductListItem;
};

export function ProductCard({ product }: ProductCardProps) {
  return (
    <Card padding="none" className="flex h-full flex-col overflow-hidden transition-shadow hover:shadow-md">
      <div className="relative aspect-[4/3] w-full bg-brand-muted">
        <ProductImage
          src={product.imageUrl}
          alt={product.name}
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
        />
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <h2 className="text-base font-semibold text-brand-text">
            <Link
              href={`/product/${product.slug}`}
              className="hover:text-brand-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary"
            >
              {product.name}
            </Link>
          </h2>
          {product.allowsCustomisation ? (
            <Badge variant="accent" className="shrink-0 text-xs">
              Customisable
            </Badge>
          ) : null}
        </div>
        {product.shortDescription ? (
          <p className="text-caption line-clamp-2">{product.shortDescription}</p>
        ) : null}
        <dl className="text-caption mt-auto grid gap-1 text-sm">
          <div className="flex justify-between gap-2">
            <dt>MOQ</dt>
            <dd className="font-medium text-brand-text">{product.minimumOrderQuantity} pcs</dd>
          </div>
          <div className="flex justify-between gap-2">
            <dt>From</dt>
            <dd className="font-medium text-brand-primary">
              {product.startingUnitPrice != null
                ? `${formatPrice(product.startingUnitPrice, product.currency)} / pc`
                : "Enquire for price"}
            </dd>
          </div>
        </dl>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <ProductAddToCartButton
            productId={product.id}
            quantity={product.minimumOrderQuantity}
            size="sm"
          />
          <Link
            href={`/product/${product.slug}`}
            className="text-sm font-semibold text-brand-primary hover:underline"
          >
            View details →
          </Link>
        </div>
      </div>
    </Card>
  );
}