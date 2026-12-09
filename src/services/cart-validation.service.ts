import "server-only";

import { createClient } from "@/lib/supabase/server";
import { listPublishedProductsForStorefront } from "@/repositories/product.repository";
import { listPricingTiersForProductIds } from "@/repositories/pricing.repository";
import { listImagesForProduct } from "@/repositories/product-image.repository";
import { mapPricingTierRow } from "@/services/mappers/pricing.mapper";
import { resolveUnitPriceForQuantityCatalog } from "@/lib/pricing-display";
import type { CartValidateRequestLine, CartValidationResult, ValidatedCartLine } from "@/types/cart";
import type { ProductRow } from "@/types/database";
import type { PricingTierRow } from "@/types/database";

export async function validateCartLines(
  requestLines: CartValidateRequestLine[],
): Promise<CartValidationResult> {
  if (requestLines.length === 0) {
    return {
      lines: [],
      totalPieces: 0,
      estimatedSubtotal: null,
      currency: "INR",
      hasBlockingIssues: false,
      summaryMessages: [],
    };
  }

  const productIds = [...new Set(requestLines.map((l) => l.productId))];
  const supabase = await createClient();
  const [productRows, tierRows] = await Promise.all([
    listPublishedProductsForStorefront(supabase, { productIds }),
    listPricingTiersForProductIds(supabase, productIds),
  ]);

  const productsById = new Map<string, ProductRow>();
  for (const row of productRows) productsById.set(row.id, row);

  const tiersByProduct = new Map<string, PricingTierRow[]>();
  for (const tier of tierRows) {
    const list = tiersByProduct.get(tier.product_id) ?? [];
    list.push(tier);
    tiersByProduct.set(tier.product_id, list);
  }

  const imageUrlByProduct = new Map<string, string | null>();
  await Promise.all(
    productIds.map(async (id) => {
      if (!productsById.has(id)) {
        imageUrlByProduct.set(id, null);
        return;
      }
      const images = await listImagesForProduct(supabase, id);
      const primary = images.find((img) => img.is_primary) ?? images[0];
      imageUrlByProduct.set(id, primary?.image_url ?? null);
    }),
  );

  const validated: ValidatedCartLine[] = [];
  const summaryMessages: string[] = [];
  let totalPieces = 0;
  let subtotalSum = 0;
  let subtotalComplete = true;
  let currency = "INR";

  for (const req of requestLines) {
    const quantity = Math.max(0, Math.floor(req.quantity));
    const product = productsById.get(req.productId);
    const messages: string[] = [];
    let canCheckout = true;

    if (!product) {
      validated.push({
        lineKey: req.lineKey,
        productId: req.productId,
        slug: "",
        name: "Unavailable product",
        imageUrl: null,
        quantity,
        minimumOrderQuantity: 1,
        customisationNotes: req.customisationNotes,
        unitPrice: null,
        currency: "INR",
        subtotal: null,
        availabilityStatus: "unavailable",
        allowsCustomisation: false,
        canCheckout: false,
        messages: ["This product is no longer available."],
        missing: true,
      });
      summaryMessages.push("One or more products are no longer published.");
      continue;
    }

    if (product.availability_status === "unavailable") {
      messages.push("This product is currently unavailable.");
      canCheckout = false;
    }

    if (quantity < product.minimum_order_quantity) {
      messages.push(`Minimum order quantity is ${product.minimum_order_quantity} pieces.`);
      canCheckout = false;
    }

    const tiers = (tiersByProduct.get(product.id) ?? []).map(mapPricingTierRow);
    const catalogTiers = tiers;
    const tierRowsLocal = tiersByProduct.get(product.id) ?? [];

    let unitPrice: number | null = null;
    if (tierRowsLocal.length > 0) {
      unitPrice = resolveUnitPriceForQuantityCatalog(catalogTiers, quantity);
      if (unitPrice == null && quantity >= product.minimum_order_quantity) {
        messages.push("Quantity is not covered by a pricing tier. Contact us for a quote.");
        canCheckout = false;
      }
    }

    const lineCurrency = tierRowsLocal[0]?.currency ?? "INR";
    currency = lineCurrency;
    const subtotal = unitPrice != null ? unitPrice * quantity : null;
    if (
      tierRowsLocal.length === 0 &&
      quantity >= product.minimum_order_quantity &&
      product.availability_status !== "unavailable"
    ) {
      messages.push("Pricing on enquiry — final price will be confirmed on WhatsApp.");
    }
    if (subtotal == null && tierRowsLocal.length > 0 && unitPrice == null) {
      subtotalComplete = false;
    } else if (subtotal != null) {
      subtotalSum += subtotal;
    } else if (tierRowsLocal.length === 0) {
      subtotalComplete = false;
    }

    totalPieces += quantity;

    validated.push({
      lineKey: req.lineKey,
      productId: product.id,
      slug: product.slug,
      name: product.name,
      imageUrl: imageUrlByProduct.get(product.id) ?? null,
      quantity,
      minimumOrderQuantity: product.minimum_order_quantity,
      customisationNotes: req.customisationNotes,
      unitPrice,
      currency: lineCurrency,
      subtotal,
      availabilityStatus: product.availability_status,
      allowsCustomisation: product.allows_customisation,
      canCheckout: canCheckout && quantity > 0,
      messages,
      missing: false,
    });
  }

  const hasBlockingIssues = validated.some((l) => !l.canCheckout || l.missing);

  return {
    lines: validated,
    totalPieces,
    estimatedSubtotal: subtotalComplete ? subtotalSum : null,
    currency,
    hasBlockingIssues,
    summaryMessages: [...new Set(summaryMessages)],
  };
}