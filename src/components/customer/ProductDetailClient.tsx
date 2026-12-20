"use client";

import { useState } from "react";
import type { ReactNode } from "react";
import Link from "next/link";
import type { Product } from "@/types/catalog";
import { formatPrice } from "@/lib/format";
import {
  formatTierLine,
  quantityPresets,
  resolveUnitPriceForQuantityCatalog,
  startingUnitPriceFromTiers,
  tierForQuantity,
} from "@/lib/pricing-display";
import { buildProductEnquiryUrl } from "@/lib/whatsapp";
import { ProductImage } from "@/components/customer/ProductImage";
import { ProductAddToCartButton } from "@/components/customer/ProductAddToCartButton";
import { Textarea } from "@/components/ui/Textarea";
import { cn } from "@/lib/cn";

type ProductDetailClientProps = {
  product: Product;
  categoryLabel?: string | null;
};

const imageZoomOnHover =
  "origin-center motion-safe:transition-transform motion-safe:duration-500 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)] [@media(hover:hover)_and_(pointer:fine)]:group-hover:scale-105";

export function ProductDetailClient({ product, categoryLabel }: ProductDetailClientProps) {
  const images = product.images ?? [];
  const tiers = product.pricingTiers ?? [];
  const [activeId, setActiveId] = useState(images[0]?.id ?? "");
  const [imageFading, setImageFading] = useState(false);
  const [quantity, setQuantity] = useState(product.minimumOrderQuantity);
  const [customisationNotes, setCustomisationNotes] = useState("");
  const [notesOpen, setNotesOpen] = useState(false);

  const presets = quantityPresets(product.minimumOrderQuantity);
  const activeImage = images.find((img) => img.id === activeId) ?? images[0];
  const unitPrice = resolveUnitPriceForQuantityCatalog(tiers, quantity);
  const currency = tiers[0]?.currency ?? "INR";
  const estimatedTotal = unitPrice != null ? unitPrice * quantity : null;
  const belowMoq = quantity < product.minimumOrderQuantity;
  const noTier = !belowMoq && unitPrice == null && tiers.length > 0;
  const unavailable = product.availabilityStatus === "unavailable";
  const canAdd = !belowMoq && !noTier && !unavailable;

  const activeTier = tierForQuantity(tiers, quantity);
  const qtyHint =
    activeTier != null
      ? formatTierLine(activeTier)
      : tiers[0]
        ? formatTierLine(tiers[0])
        : null;

  const starting = startingUnitPriceFromTiers(tiers);
  const displayUnitPrice =
    unitPrice != null && !belowMoq ? unitPrice : starting?.price ?? null;
  const displayCurrency = starting?.currency ?? currency;

  const eyebrow =
    categoryLabel?.trim() || product.productType?.trim() || null;

  const whatsAppUrl = buildProductEnquiryUrl({
    productName: product.name,
    productSlug: product.slug,
    quantity,
    unitPrice,
    currency,
    estimatedTotal,
  });

  function selectImage(id: string) {
    if (id === activeId) return;
    setImageFading(true);
    window.setTimeout(() => {
      setActiveId(id);
      setImageFading(false);
    }, 120);
  }

  const hasCustomisationSection =
    product.allowsCustomisation || Boolean(product.customisationDetails?.trim());
  const hasDescription =
    Boolean(product.description?.trim()) || Boolean(product.shortDescription?.trim());
  return (
    <div className="grid grid-cols-1 gap-7 lg:grid-cols-[1.3fr_1fr] lg:items-start lg:gap-11">
      <section aria-label="Product images" className="lg:sticky lg:top-6">
        <div className="group relative aspect-[4/3.6] overflow-hidden rounded-3xl border border-brand-border bg-brand-muted shadow-brand-soft">
          {product.allowsCustomisation ? (
            <span className="absolute left-3 top-3 z-10 flex items-center gap-1 rounded-full border border-brand-border/80 bg-brand-card/90 px-2.5 py-1 text-xs font-semibold text-brand-primary backdrop-blur-sm sm:left-4 sm:top-4 sm:px-3.5 sm:py-1.5">
              <span aria-hidden>✦</span> Custom return gift
            </span>
          ) : null}
          <div
            className={cn(
              "relative h-full w-full overflow-hidden",
              imageFading && "opacity-40 motion-safe:transition-opacity motion-safe:duration-150",
            )}
          >
            <ProductImage
              src={activeImage?.imageUrl}
              alt={activeImage?.altText ?? product.name}
              focalX={activeImage?.focalX}
              focalY={activeImage?.focalY}
              priority
              sizes="(max-width: 1024px) 100vw, 58vw"
              className={imageZoomOnHover}
            />
          </div>
        </div>
        {images.length > 1 ? (
          <ul className="mt-3.5 flex gap-3 overflow-x-auto pb-1">
            {images.map((img, imageIndex) => {
              const isActive = img.id === activeImage?.id;
              return (
                <li key={img.id} className="shrink-0">
                  <button
                    type="button"
                    onClick={() => selectImage(img.id)}
                    className={cn(
                      "h-[4.5rem] w-[4.5rem] overflow-hidden rounded-2xl border-2 bg-brand-card p-0.5 motion-safe:transition-[border-color,box-shadow,transform]",
                      isActive
                        ? "border-brand-primary shadow-[0_4px_12px_rgb(142_81_50/0.18)]"
                        : "border-transparent opacity-90 [@media(hover:hover)_and_(pointer:fine)]:hover:-translate-y-0.5",
                    )}
                    aria-label={`View image ${imageIndex + 1}`}
                    aria-current={isActive ? "true" : undefined}
                  >
                    <div className="relative h-full w-full overflow-hidden rounded-[10px]">
                      <ProductImage
                        src={img.imageUrl}
                        alt={
                          img.altText?.trim() || `${product.name} — image ${imageIndex + 1}`
                        }
                        focalX={img.focalX}
                        focalY={img.focalY}
                        sizes="72px"
                      />
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        ) : null}
      </section>

      <div className="min-w-0 space-y-5 sm:space-y-6">
        <header>
          {eyebrow ? (
            <span className="mb-2 block text-[11px] font-bold uppercase tracking-wider text-brand-primary sm:text-xs">
              {eyebrow}
            </span>
          ) : null}
          <h1 className="text-2xl font-bold leading-tight tracking-tight text-brand-text sm:text-3xl">
            {product.name}
          </h1>
        </header>

        <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-brand-border pb-4">
          {displayUnitPrice != null ? (
            <p className="text-2xl font-bold text-brand-primary sm:text-[1.75rem]">
              {formatPrice(displayUnitPrice, displayCurrency)}{" "}
              <small className="text-sm font-medium text-brand-text-muted">/ pc</small>
            </p>
          ) : (
            <p className="text-lg font-semibold text-brand-primary">Enquire for price</p>
          )}
          <div className="flex flex-wrap gap-2">
            <span className="rounded-lg bg-brand-secondary/20 px-2.5 py-1 text-xs font-semibold text-brand-text">
              MOQ: {product.minimumOrderQuantity} pcs
            </span>
            {product.processingDays != null ? (
              <span className="rounded-lg bg-brand-secondary/20 px-2.5 py-1 text-xs font-semibold text-brand-text">
                {product.processingDays} days processing
              </span>
            ) : null}
          </div>
        </div>

        <div className="rounded-[20px] border border-brand-border bg-brand-card p-4 shadow-brand-soft sm:p-5">
          <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
            <span className="text-sm font-semibold text-brand-text">Order quantity</span>
            {qtyHint ? (
              <span className="text-xs text-brand-text-muted">{qtyHint}</span>
            ) : null}
          </div>

          <div className="mb-4 flex flex-wrap gap-2">
            {presets.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setQuantity(preset)}
                className={cn(
                  "min-h-10 rounded-[10px] border px-3 py-2 text-sm font-semibold motion-safe:transition-colors",
                  quantity === preset
                    ? "border-brand-primary bg-brand-secondary/25 text-brand-primary"
                    : "border-brand-border bg-brand-muted text-brand-text [@media(hover:hover)_and_(pointer:fine)]:hover:border-brand-primary [@media(hover:hover)_and_(pointer:fine)]:hover:text-brand-primary",
                )}
              >
                {preset}
              </button>
            ))}
            <input
              id="order-qty"
              type="number"
              min={1}
              step={1}
              value={quantity}
              onChange={(e) => setQuantity(Number(e.target.value) || 0)}
              aria-label="Order quantity in pieces"
              className="min-h-10 min-w-[5rem] flex-1 rounded-[10px] border border-brand-border bg-brand-muted px-3 text-center text-sm font-semibold text-brand-text outline-none focus:border-brand-primary sm:max-w-[6.5rem]"
            />
          </div>

          <button
            type="button"
            className="mb-3 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-primary"
            onClick={() => setNotesOpen((open) => !open)}
            aria-expanded={notesOpen}
          >
            <span aria-hidden>{notesOpen ? "−" : "+"}</span>
            {product.allowsCustomisation
              ? "Add customisation instructions (names, colours, tags)"
              : "Add notes for this order (optional)"}
          </button>

          {notesOpen ? (
            <div className="mb-4">
              {product.allowsCustomisation ? (
                <Textarea
                  label="Customisation instructions"
                  name="detail-customisation"
                  value={customisationNotes}
                  onChange={(e) => setCustomisationNotes(e.target.value)}
                  placeholder="e.g. Baby shower name tag, colour mix…"
                  rows={3}
                />
              ) : (
                <Textarea
                  label="Order notes"
                  name="detail-notes"
                  value={customisationNotes}
                  onChange={(e) => setCustomisationNotes(e.target.value)}
                  rows={2}
                />
              )}
            </div>
          ) : null}

          {belowMoq ? (
            <p className="mb-3 text-sm text-red-700" role="alert">
              Minimum order is {product.minimumOrderQuantity} pieces.
            </p>
          ) : null}
          {noTier ? (
            <p className="mb-3 text-sm text-amber-900" role="alert">
              This quantity is not covered by a standard tier. Contact us for a quote.
            </p>
          ) : null}
          {unavailable ? (
            <p className="mb-3 text-sm text-red-700" role="alert">
              This product cannot be added right now.
            </p>
          ) : null}

          {estimatedTotal != null && !belowMoq ? (
            <div className="mb-4 flex items-center justify-between rounded-xl bg-brand-muted px-3.5 py-3">
              <span className="text-sm text-brand-text-muted">Estimated bulk total</span>
              <span className="text-xl font-bold text-brand-primary">
                {formatPrice(estimatedTotal, currency)}
              </span>
            </div>
          ) : null}

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-[1.4fr_1fr]">
            <ProductAddToCartButton
              productId={product.id}
              quantity={quantity}
              customisationNotes={customisationNotes}
              disabled={!canAdd}
              size="lg"
              showQuantityInAddedLabel
              className="w-full min-h-11 rounded-xl"
            />
            <a
              href={whatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 w-full items-center justify-center gap-1.5 rounded-xl border border-emerald-700/25 bg-emerald-50 px-3 text-sm font-semibold text-emerald-800 motion-safe:transition-colors [@media(hover:hover)_and_(pointer:fine)]:hover:bg-emerald-100"
            >
              WhatsApp enquiry
            </a>
          </div>

          <p className="text-caption mt-2.5 text-center text-[11.5px]">
            Indicative pricing only. Final quote confirmed with customisation details.
          </p>

          <p className="mt-3 text-center">
            <Link
              href="/cart"
              className="text-sm font-semibold text-brand-primary hover:underline"
            >
              View cart
            </Link>
          </p>
        </div>

        <div className="border-t border-brand-border">
          {hasDescription ? (
            <PdpAccordion title="Product description" defaultOpen>
              {product.shortDescription ? (
                <p className="mb-2 font-semibold text-brand-text">{product.shortDescription}</p>
              ) : null}
              {product.description ? (
                <p className="whitespace-pre-wrap">{product.description}</p>
              ) : null}
            </PdpAccordion>
          ) : null}

          <PdpAccordion title="Specifications & dimensions">
            <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-x-4">
              <Spec label="Minimum order" value={`${product.minimumOrderQuantity} pieces`} />
              <Spec label="Availability" value={availabilityLabel(product.availabilityStatus)} />
              {product.material ? <Spec label="Material" value={product.material} /> : null}
              {product.dimensions ? <Spec label="Dimensions" value={product.dimensions} /> : null}
              {product.weight != null ? (
                <Spec label="Weight" value={formatWeightGrams(product.weight)} />
              ) : null}
              {product.processingDays != null ? (
                <Spec label="Processing" value={`${product.processingDays} days`} />
              ) : null}
            </dl>
            {tiers.length > 0 ? (
              <div className="mt-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-brand-text-muted">
                  Quantity pricing
                </p>
                <ul className="mt-2 space-y-1 text-sm">
                  {tiers.map((tier) => (
                    <li key={tier.id}>{formatTierLine(tier)}</li>
                  ))}
                </ul>
              </div>
            ) : null}
          </PdpAccordion>

          {hasCustomisationSection ? (
            <PdpAccordion title="Customisation & bulk delivery">
              {product.customisationDetails ? (
                <p className="whitespace-pre-wrap">{product.customisationDetails}</p>
              ) : (
                <p>
                  This item supports customisation. Add instructions in the order box above or
                  message us on WhatsApp with your event details.
                </p>
              )}
            </PdpAccordion>
          ) : null}
        </div>
      </div>
    </div>
  );
}

function PdpAccordion({
  title,
  children,
  defaultOpen = false,
}: {
  title: string;
  children: ReactNode;
  defaultOpen?: boolean;
}) {
  return (
    <details
      className="group/acc border-b border-brand-border"
      open={defaultOpen}
    >
      <summary className="flex cursor-pointer list-none items-center justify-between py-4 pr-1 text-sm font-semibold text-brand-text marker:content-none [&::-webkit-details-marker]:hidden motion-safe:transition-colors [@media(hover:hover)_and_(pointer:fine)]:hover:text-brand-primary">
        <span>{title}</span>
        <span
          className="text-lg font-normal text-brand-primary motion-safe:transition-transform group-open/acc:rotate-45"
          aria-hidden
        >
          +
        </span>
      </summary>
      <div className="text-caption pb-4 pl-0.5 text-sm leading-relaxed">{children}</div>
    </details>
  );
}

function Spec({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-[11.5px] uppercase tracking-wide text-brand-text-muted">{label}</dt>
      <dd className="mt-0.5 font-semibold text-brand-text">{value}</dd>
    </div>
  );
}

function formatWeightGrams(grams: number): string {
  const rounded = Math.round(grams * 10) / 10;
  const text = Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
  return `${text} g`;
}

function availabilityLabel(status: Product["availabilityStatus"]): string {
  switch (status) {
    case "available":
      return "Available";
    case "made_to_order":
      return "Made to order";
    case "unavailable":
      return "Currently unavailable";
    default:
      return status;
  }
}