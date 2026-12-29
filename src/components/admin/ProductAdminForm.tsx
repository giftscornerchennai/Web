"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { saveProductAction, type ActionState } from "@/app/admin/actions/products";
import { partitionCategoriesForAdmin } from "@/config/shop-nav";
import type { AdminProductDetail } from "@/types/admin-product";
import type { CategoryRow, PricingTierRow, ProductImageRow } from "@/types/database";
import { ProductImagesPanel } from "@/components/admin/ProductImagesPanel";
import { PricingTiersPanel } from "@/components/admin/PricingTiersPanel";

const initial: ActionState = {};

type ProductAdminFormProps = {
  categories: CategoryRow[];
  product?: AdminProductDetail;
  images?: ProductImageRow[];
  tiers?: PricingTierRow[];
  imageKitConfigured: boolean;
  imageFocalEnabled?: boolean;
  mrpEnabled?: boolean;
  initialCategoryIds?: string[];
  contextCategoryId?: string;
  contextCategoryName?: string;
};

export function ProductAdminForm({
  categories,
  product,
  images = [],
  tiers = [],
  imageKitConfigured,
  imageFocalEnabled = true,
  mrpEnabled = true,
  initialCategoryIds = [],
  contextCategoryId,
  contextCategoryName,
}: ProductAdminFormProps) {
  const [state, formAction, pending] = useActionState(saveProductAction, initial);
  const selected = new Set([...initialCategoryIds, ...(product?.categoryIds ?? [])]);
  const sortedCategories = [...categories].sort(
    (a, b) => a.display_order - b.display_order || a.name.localeCompare(b.name),
  );

  return (
    <div className="space-y-10">
      {!product && contextCategoryId && contextCategoryName ? (
        <p className="rounded-lg border border-brand-border bg-brand-card px-3 py-2 text-sm text-brand-text">
          Adding to category:{" "}
          <span className="font-medium text-brand-text">{contextCategoryName}</span>
          . You can select additional categories below.
        </p>
      ) : null}
      {!mrpEnabled ? (
        <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-950">
          MRP is not saved yet — run{" "}
          <code className="text-xs">supabase/migrations/20260320120000_product_mrp.sql</code> in
          Supabase SQL Editor, then reload the API schema cache. Other product fields still save.
        </p>
      ) : null}
      <form action={formAction} className="space-y-6 rounded-xl border border-brand-border bg-brand-card p-6">
        {product ? <input type="hidden" name="id" value={product.id} /> : null}
        {contextCategoryId ? (
          <input type="hidden" name="contextCategoryId" value={contextCategoryId} />
        ) : null}
        <ProductFormFields
          product={product}
          categories={sortedCategories}
          selected={selected}
        />
        {state.error ? (
          <p className="text-sm text-red-700" role="alert">
            {state.error}
          </p>
        ) : null}
        {state.success ? (
          <p className="text-sm text-emerald-800" role="status">
            Product saved.
          </p>
        ) : null}
        <div className="flex flex-wrap gap-3">
          <Button type="submit" disabled={pending}>
            {pending ? "Saving…" : product ? "Save changes" : "Create product"}
          </Button>
        </div>
      </form>

      {product ? (
        <>
          <ProductImagesPanel
            productId={product.id}
            productSlug={product.slug}
            images={images}
            imageKitConfigured={imageKitConfigured}
            imageFocalEnabled={imageFocalEnabled}
          />
          <PricingTiersPanel productId={product.id} tiers={tiers} />
        </>
      ) : null}
    </div>
  );
}

function ProductFormFields({
  product,
  categories,
  selected,
}: {
  product?: AdminProductDetail;
  categories: CategoryRow[];
  selected: Set<string>;
}) {
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2">
        <Input label="Product name" name="name" required defaultValue={product?.name} />
        <Input label="Slug" name="slug" defaultValue={product?.slug} placeholder="brass-return-gift-box" />
        <Input label="SKU" name="sku" defaultValue={product?.sku ?? ""} />
        <Input
          label="MOQ"
          name="minimumOrderQuantity"
          type="number"
          min={1}
          defaultValue={product?.minimum_order_quantity ?? 1}
        />
        <Input
          label="MRP (₹ per piece, optional)"
          name="mrp"
          type="number"
          step="0.01"
          min={0.01}
          defaultValue={product?.mrp ?? ""}
          hint="List price for discount on All products listing cards. Must be higher than tier prices to show % off."
        />
      </div>
      <Input
        label="Short description"
        name="shortDescription"
        defaultValue={product?.short_description ?? ""}
      />
      <Textarea label="Description" name="description" rows={4} defaultValue={product?.description ?? ""} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Input label="Material" name="material" defaultValue={product?.material ?? ""} />
        <Input
          label="Product type"
          name="productType"
          defaultValue={product?.product_type ?? ""}
          placeholder="e.g. combo, tray"
        />
        <Input label="Dimensions" name="dimensions" defaultValue={product?.dimensions ?? ""} />
        <Input
          label="Weight (grams)"
          name="weight"
          type="number"
          step="1"
          min={0}
          defaultValue={product?.weight ?? ""}
          hint="Product weight in grams (e.g. 250 for a quarter kilo)."
        />
        <Input
          label="Processing days"
          name="processingDays"
          type="number"
          min={0}
          defaultValue={product?.processing_days ?? ""}
        />
        <div>
          <label htmlFor="availabilityStatus" className="text-sm font-medium text-brand-text">
            Availability
          </label>
          <select
            id="availabilityStatus"
            name="availabilityStatus"
            defaultValue={product?.availability_status ?? "available"}
            className="mt-1 w-full rounded-lg border border-brand-border bg-brand-card px-3 py-2 text-sm"
          >
            <option value="available">Available</option>
            <option value="made_to_order">Made to order</option>
            <option value="unavailable">Unavailable</option>
          </select>
        </div>
      </div>
      <fieldset className="space-y-2">
        <legend className="text-sm font-medium text-brand-text">Categories</legend>
        <CategoryCheckboxes categories={categories} selected={selected} />
      </fieldset>
      <Textarea
        label="Customisation details"
        name="customisationDetails"
        rows={2}
        defaultValue={product?.customisation_details ?? ""}
      />
      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          name="allowsCustomisation"
          defaultChecked={product?.allows_customisation ?? false}
          className="h-4 w-4 rounded"
        />
        Allows customisation
      </label>
      <div className="flex flex-wrap gap-6 text-sm">
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            name="isPublished"
            defaultChecked={product?.is_published ?? false}
            className="h-4 w-4 rounded"
          />
          Published
        </label>
        <label className="flex items-center gap-2">
          <input type="checkbox" name="isFeatured" defaultChecked={product?.is_featured ?? false} className="h-4 w-4 rounded" />
          Featured
        </label>
        <Input
          label="Display order"
          name="displayOrder"
          type="number"
          defaultValue={product?.display_order ?? 0}
          className="max-w-[8rem]"
        />
      </div>
    </>
  );
}

function CategoryCheckboxList({
  categories,
  selected,
}: {
  categories: CategoryRow[];
  selected: Set<string>;
}) {
  if (categories.length === 0) {
    return <p className="text-caption text-sm">No categories in this group yet.</p>;
  }
  return (
    <ul className="grid gap-2 sm:grid-cols-2">
      {categories.map((cat) => (
        <li key={cat.id}>
          <label className="flex items-center gap-2 rounded-lg border border-brand-border px-3 py-2 text-sm">
            <input
              type="checkbox"
              name="categoryIds"
              value={cat.id}
              defaultChecked={selected.has(cat.id)}
              className="h-4 w-4 rounded"
            />
            {cat.name}
          </label>
        </li>
      ))}
    </ul>
  );
}

function CategoryCheckboxes({
  categories,
  selected,
}: {
  categories: CategoryRow[];
  selected: Set<string>;
}) {
  if (categories.length === 0) {
    return <p className="text-caption text-sm">Add a category first.</p>;
  }

  const { occasions, combos, materials } = partitionCategoriesForAdmin(categories);
  const occasionCats = occasions.map((r) => r.category).filter((c): c is CategoryRow => c != null);
  const comboCats = combos.map((r) => r.category).filter((c): c is CategoryRow => c != null);

  return (
    <div className="flex flex-col gap-5">
      <div>
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-brand-text-muted">
          Shop by occasion
        </p>
        <CategoryCheckboxList categories={occasionCats} selected={selected} />
      </div>
      <div>
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-brand-text-muted">
          Combos
        </p>
        <CategoryCheckboxList categories={comboCats} selected={selected} />
      </div>
      <div>
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-brand-text-muted">
          Materials
        </p>
        <CategoryCheckboxList categories={materials} selected={selected} />
      </div>
    </div>
  );
}