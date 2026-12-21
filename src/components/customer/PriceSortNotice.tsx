import { PRICE_SORT_MAX_PRODUCTS } from "@/services/storefront.service";

type PriceSortNoticeProps = {
  show: boolean | undefined;
};

export function PriceSortNotice({ show }: PriceSortNoticeProps) {
  if (!show) return null;
  return (
    <p className="text-caption mb-4 text-sm" role="status">
      Price sorting uses catalogue-wide tier pricing (large catalogues over{" "}
      {PRICE_SORT_MAX_PRODUCTS} products may take a moment on first load).
    </p>
  );
}