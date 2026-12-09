import { deliveryPolicy, isLikelyChennaiDelivery } from "@/config/delivery";
import { cn } from "@/lib/cn";

type DeliveryInfoCardProps = {
  /** When set, highlights the Chennai Porter block if the city looks like Chennai. */
  deliveryCity?: string;
  className?: string;
  compact?: boolean;
};

export function DeliveryInfoCard({
  deliveryCity = "",
  className,
  compact = false,
}: DeliveryInfoCardProps) {
  const highlightChennai = isLikelyChennaiDelivery(deliveryCity);

  return (
    <section
      className={cn(
        "rounded-xl border border-brand-border bg-gradient-to-br from-brand-card via-brand-card to-brand-muted/40 p-4 shadow-brand-soft sm:p-5",
        className,
      )}
      aria-labelledby="delivery-info-heading"
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <h2 id="delivery-info-heading" className="text-base font-semibold text-brand-text sm:text-lg">
          Delivery
        </h2>
        <span className="rounded-full bg-brand-secondary/25 px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wide text-brand-text">
          {deliveryPolicy.headline}
        </span>
      </div>
      {!compact ? (
        <p className="text-caption mt-2 text-sm">{deliveryPolicy.summary}</p>
      ) : null}

      <ul className={cn("mt-3 space-y-3", compact && "mt-2")}>
        <li
          className={cn(
            "rounded-lg border px-3 py-3 sm:px-4",
            highlightChennai
              ? "border-brand-primary/40 bg-brand-primary/5"
              : "border-brand-border bg-brand-card/80",
          )}
        >
          <p className="text-sm font-semibold text-brand-text">{deliveryPolicy.withinChennai.title}</p>
          <p className="text-caption mt-1 text-sm leading-relaxed">
            {deliveryPolicy.withinChennai.detail}
          </p>
          {highlightChennai ? (
            <p className="mt-2 text-xs font-medium text-brand-primary">
              Matches your delivery city — this usually applies to you.
            </p>
          ) : null}
        </li>
        <li className="rounded-lg border border-brand-border bg-brand-card/80 px-3 py-3 sm:px-4">
          <p className="text-sm font-semibold text-brand-text">{deliveryPolicy.outsideChennai.title}</p>
          <p className="text-caption mt-1 text-sm leading-relaxed">{deliveryPolicy.outsideChennai.detail}</p>
        </li>
      </ul>
    </section>
  );
}