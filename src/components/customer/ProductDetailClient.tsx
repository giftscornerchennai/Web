"use client";

import { useState } from "react";
import type { Product } from "@/types/catalog";
import { formatPrice } from "@/lib/format";
import {
  formatTierLine,
  resolveUnitPriceForQuantityCatalog,
} from "@/lib/pricing-display";
import { buildProductEnquiryUrl } from "@/lib/whatsapp";
import { Button } from "@/components/ui/Button";
import { ProductImage } from "@/components/customer/ProductImage";
import { ProductAddToCartButton } from "@/components/customer/ProductAddToCartButton";
import { Textarea } from "@/components/ui/Textarea";
import { cn } from "@/lib/cn";
import Link from "next/link";

type ProductDetailClientProps = {
  product: Product;
};

export function ProductDetailClient({ product }: ProductDetailClientProps) {
  const images = product.images ?? [];
  const tiers = product.pricingTiers ?? [];
  const [activeId, setActiveId] = useState(images[0]?.id ?? "");
  const [quantity, setQuantity] = useState(product.minimumOrderQuantity);
  const [customisationNotes, setCustomisationNotes] = useState("");

  const activeImage = images.find((img) => img.id === activeId) ?? images[0];
  const unitPrice = resolveUnitPriceForQuantityCatalog(tiers, quantity);
  const currency = tiers[0]?.currency ?? "INR";
  const estimatedTotal = unitPrice != null ? unitPrice * quantity : null;
  const belowMoq = quantity < product.minimumOrderQuantity;
  const noTier = !belowMoq && unitPrice == null && tiers.length > 0;
  const unavailable = product.availabilityStatus === "unavailable";
  const canAdd = !belowMoq && !noTier && !unavailable;

  const whatsAppUrl = buildProductEnquiryUrl({
    productName: product.name,
    productSlug: product.slug,
    quantity,
    unitPrice,
    currency,
    estimatedTotal,
  });

  return (
    <div className="grid gap-10 lg:grid-cols-2">
      <section aria-label="Product images">
        <div className="relative aspect-[4/3] overflow-hidden rounded-xl border border-brand-border bg-brand-muted">
          <ProductImage
            src={activeImage?.imageUrl}
            alt={activeImage?.altText ?? product.name}
            priority
            sizes="(max-width: 1024px) 100vw, 50vw"
          />
        </div>
        {images.length > 1 ? (
          <ul className="mt-3 flex gap-2 overflow-x-auto pb-1">
            {images.map((img, imageIndex) => (
              <li key={img.id}>
                <button
                  type="button"
                  onClick={() => setActiveId(img.id)}
                  className={cn(
                    "relative h-16 w-16 shrink-0 overflow-hidden rounded-lg border-2",
                    img.id === activeImage?.id
                      ? "border-brand-primary"
                      : "border-transparent opacity-80 hover:opacity-100",
                  )}
                >
                  <ProductImage
                    src={img.imageUrl}
                    alt={
                      img.altText?.trim() || `${product.name} — image ${imageIndex + 1}`
                    }
                    sizes="64px"
                  />
                </button>
              </li>
            ))}
          </ul>
        ) : null}
      </section>

      <section className="space-y-6">
        <div>
          <h1 className="text-display text-2xl sm:text-3xl">{product.name}</h1>
          {product.shortDescription ? (
            <p className="text-lead mt-2">{product.shortDescription}</p>
          ) : null}
        </div>

        <dl className="grid gap-3 text-sm sm:grid-cols-2">
          <Spec label="MOQ" value={`${product.minimumOrderQuantity} pieces`} />
          <Spec label="Availability" value={availabilityLabel(product.availabilityStatus)} />
          {product.material ? <Spec label="Material" value={product.material} /> : null}
          {product.dimensions ? <Spec label="Dimensions" value={product.dimensions} /> : null}
          {product.weight != null ? <Spec label="Weight" value={`${product.weight} kg`} /> : null}
          {product.processingDays != null ? (
            <Spec label="Processing" value={`${product.processingDays} days`} />
          ) : null}
        </dl>

        {product.description ? (
          <div>
            <h2 className="text-lg font-semibold">Description</h2>
            <p className="text-caption mt-2 whitespace-pre-wrap">{product.description}</p>
          </div>
        ) : null}

        {product.allowsCustomisation && product.customisationDetails ? (
          <p className="rounded-lg border border-brand-border bg-brand-muted px-3 py-2 text-sm">
            <strong>Customisation:</strong> {product.customisationDetails}
          </p>
        ) : null}

        {tiers.length > 0 ? (
          <div>
            <h2 className="text-lg font-semibold text-brand-text">Quantity pricing</h2>
            <ul className="text-caption mt-2 space-y-1 text-sm">
              {tiers.map((tier) => (
                <li key={tier.id}>{formatTierLine(tier)}</li>
              ))}
            </ul>
          </div>
        ) : null}

        <div className="rounded-xl border border-brand-border bg-brand-card p-4 shadow-brand-soft">
          <label htmlFor="order-qty" className="text-sm font-medium text-brand-text">
            Order quantity (pieces)
          </label>
          <input
            id="order-qty"
            type="number"
            min={1}
            step={1}
            value={quantity}
            onChange={(e) => setQuantity(Number(e.target.value) || 0)}
            className="mt-1.5 w-full max-w-xs rounded-lg border border-brand-border px-3 py-2.5 text-sm"
          />
          {belowMoq ? (
            <p className="mt-2 text-sm text-red-700" role="alert">
              Minimum order is {product.minimumOrderQuantity} pieces.
            </p>
          ) : null}
          {noTier ? (
            <p className="mt-2 text-sm text-amber-900">
              This quantity is not covered by a standard tier. Contact us for a quote.
            </p>
          ) : null}
          {unitPrice != null && !belowMoq ? (
            <p className="mt-3 text-sm">
              Unit price: <strong>{formatPrice(unitPrice, currency)}</strong> / pc
              <br />
              Estimated total:{" "}
              <strong className="text-brand-primary">
                {formatPrice(estimatedTotal!, currency)}
              </strong>
            </p>
          ) : null}
          {product.allowsCustomisation ? (
            <Textarea
              className="mt-4"
              label="Customisation instructions (optional)"
              name="detail-customisation"
              value={customisationNotes}
              onChange={(e) => setCustomisationNotes(e.target.value)}
              placeholder="Names, logo, colours, packaging…"
              rows={3}
            />
          ) : (
            <Textarea
              className="mt-4"
              label="Notes for this item (optional)"
              name="detail-notes"
              value={customisationNotes}
              onChange={(e) => setCustomisationNotes(e.target.value)}
              rows={2}
            />
          )}
          <p className="text-caption mt-3 text-xs">
            Indicative pricing only. Final price may vary with customisation and order details.
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <ProductAddToCartButton
              productId={product.id}
              quantity={quantity}
              customisationNotes={customisationNotes}
              disabled={!canAdd}
              size="lg"
            />
            <Link href="/cart">
              <Button type="button" variant="secondary" size="lg">
                View cart
              </Button>
            </Link>
            <a href={whatsAppUrl} target="_blank" rel="noopener noreferrer">
              <Button type="button" variant="secondary" size="lg">
                Enquire on WhatsApp
              </Button>
            </a>
          </div>
          {unavailable ? (
            <p className="mt-2 text-sm text-red-700">This product cannot be added right now.</p>
          ) : null}
        </div>
      </section>
    </div>
  );
}

function Spec({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-brand-text-muted">{label}</dt>
      <dd className="font-medium text-brand-text">{value}</dd>
    </div>
  );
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