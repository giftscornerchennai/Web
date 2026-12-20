import { formatPrice } from "@/lib/format";
import { hasMrpDiscount, percentOffFromMrp } from "@/lib/pricing-display";
import { cn } from "@/lib/cn";

type ProductListPriceProps = {
  startingUnitPrice: number | null;
  mrpPerPiece: number | null;
  currency: string;
  className?: string;
};

export function ProductListPrice({
  startingUnitPrice,
  mrpPerPiece,
  currency,
  className,
}: ProductListPriceProps) {
  const hasPrice = startingUnitPrice != null;
  const discountPercent =
    hasPrice && mrpPerPiece != null
      ? percentOffFromMrp(mrpPerPiece, startingUnitPrice)
      : null;
  const showDiscount = discountPercent != null;

  if (!hasPrice) {
    return (
      <p className={cn("mt-0.5 text-sm font-semibold text-brand-primary sm:text-base", className)}>
        Enquire for price
      </p>
    );
  }

  const saleLabel = formatPrice(startingUnitPrice, currency);
  const ariaLabel = showDiscount
    ? `Sale price ${saleLabel} per piece, was ${formatPrice(mrpPerPiece!, currency)}, ${discountPercent} percent off`
    : `Starting from ${saleLabel} per piece`;

  return (
    <div className={cn("mt-0.5", className)} aria-label={ariaLabel}>
      {showDiscount ? (
        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
          <p className="text-sm text-brand-text-muted line-through">
            {formatPrice(mrpPerPiece!, currency)}
          </p>
          <p className="text-brand-primary">
            <span className="text-lg font-bold sm:text-xl">{saleLabel}</span>{" "}
            <span className="text-xs font-medium text-brand-text-muted sm:text-sm">/ pc</span>
          </p>
          <span className="rounded-md bg-brand-secondary/25 px-1.5 py-0.5 text-[10px] font-bold text-brand-text sm:text-xs">
            {discountPercent}% off
          </span>
        </div>
      ) : (
        <p className="text-brand-primary">
          <span className="text-lg font-bold sm:text-xl">{saleLabel}</span>{" "}
          <span className="text-xs font-medium text-brand-text-muted sm:text-sm">/ pc</span>
        </p>
      )}
    </div>
  );
}

/** Corner badge for product card image when MRP discount applies. */
export function ProductCardDiscountBadge({
  startingUnitPrice,
  mrpPerPiece,
}: {
  startingUnitPrice: number | null;
  mrpPerPiece: number | null;
}) {
  if (startingUnitPrice == null || mrpPerPiece == null) return null;
  const percent = percentOffFromMrp(mrpPerPiece, startingUnitPrice);
  if (percent == null) return null;

  return (
    <span className="absolute right-2 top-2 z-10 rounded-md bg-brand-primary px-2 py-0.5 text-[10px] font-bold text-white shadow-brand-soft sm:right-3 sm:top-3 sm:text-xs">
      {percent}% off
    </span>
  );
}

export { hasMrpDiscount };