import Link from "next/link";
import type { ProductListItem } from "@/types/catalog";
import { cn } from "@/lib/cn";
import { ProductCardImageCarousel } from "@/components/customer/ProductCardImageCarousel";
import {
  ProductCardDiscountBadge,
  ProductListPrice,
} from "@/components/customer/ProductListPrice";
import { ProductAddToCartButton } from "@/components/customer/ProductAddToCartButton";

type ProductCardProps = {
  product: ProductListItem;
};

const imageZoomOnHover =
  "origin-center motion-safe:transition-transform motion-safe:duration-500 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)] [@media(hover:hover)_and_(pointer:fine)]:group-hover:scale-105";

export function ProductCard({ product }: ProductCardProps) {
  return (
    <article className="group flex h-full w-full min-w-0 flex-col rounded-[20px] border border-brand-border bg-brand-card p-2.5 shadow-brand-soft sm:p-3">
      <div className="relative isolate aspect-[4/5] w-full overflow-hidden rounded-[14px] bg-brand-muted sm:aspect-[5/4]">
        <ProductCardDiscountBadge
          startingUnitPrice={product.startingUnitPrice}
          mrpPerPiece={product.mrpPerPiece}
        />
        {product.allowsCustomisation ? (
          <span className="absolute left-2 top-2 z-10 flex items-center gap-1 rounded-full border border-brand-border/80 bg-brand-card/90 px-2 py-0.5 text-[10px] font-semibold text-brand-primary backdrop-blur-sm sm:left-3 sm:top-3 sm:px-2.5 sm:py-1 sm:text-xs">
            <span aria-hidden>✦</span> Customisable
          </span>
        ) : null}
        <div className="relative h-full w-full overflow-hidden">
          <ProductCardImageCarousel
            slides={
              product.cardImages.length > 0
                ? product.cardImages
                : product.imageUrl
                  ? [
                      {
                        imageUrl: product.imageUrl,
                        focalX: product.imageFocalX,
                        focalY: product.imageFocalY,
                        altText: null,
                      },
                    ]
                  : []
            }
            productName={product.name}
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            singleImageClassName={imageZoomOnHover}
          />
        </div>
      </div>

      <div className="flex flex-1 flex-col px-1 pb-1 pt-3 sm:px-1.5 sm:pt-3.5">
        <div className="mb-2 sm:mb-3">
          <h2 className="line-clamp-2 text-base font-bold tracking-tight text-brand-text sm:text-lg">
            <Link
              href={`/product/${product.slug}`}
              className="hover:text-brand-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary"
            >
              {product.name}
            </Link>
          </h2>
          {product.shortDescription ? (
            <p className="text-caption mt-0.5 line-clamp-2 text-xs sm:mt-1 sm:text-sm">
              {product.shortDescription}
            </p>
          ) : null}
        </div>

        <div className="mb-3 flex items-center justify-between gap-2 rounded-xl bg-brand-muted px-2.5 py-2 sm:mb-3.5 sm:px-3">
          <div className="min-w-0">
            <span className="block text-[10px] font-medium uppercase tracking-wide text-brand-text-muted sm:text-xs">
              Starting from
            </span>
            <ProductListPrice
              startingUnitPrice={product.startingUnitPrice}
              mrpPerPiece={product.mrpPerPiece}
              currency={product.currency}
            />
          </div>
          <div className="shrink-0 rounded-lg bg-brand-secondary/20 px-2 py-1 text-[10px] font-semibold text-brand-text sm:px-2.5 sm:text-xs">
            MOQ: {product.minimumOrderQuantity} pcs
          </div>
        </div>

        <div className="mt-auto flex flex-col gap-2 sm:flex-row sm:items-stretch">
          <ProductAddToCartButton
            productId={product.id}
            quantity={product.minimumOrderQuantity}
            size="sm"
            showQuantityInAddedLabel
            className="w-full sm:flex-1"
          />
          <Link
            href={`/product/${product.slug}`}
            className={cn(
              "inline-flex min-h-11 w-full items-center justify-center gap-1 rounded-xl border border-brand-border px-3.5 text-sm font-semibold text-brand-primary",
              "transition-colors hover:bg-brand-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary",
              "[@media(hover:hover)_and_(pointer:fine)]:hover:border-brand-primary",
              "sm:w-auto sm:shrink-0",
            )}
          >
            Details
            <span
              className="inline-block motion-safe:transition-transform [@media(hover:hover)_and_(pointer:fine)]:group-hover:translate-x-0.5"
              aria-hidden
            >
              →
            </span>
          </Link>
        </div>
      </div>
    </article>
  );
}