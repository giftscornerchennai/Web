"use client";

import { useActionState, useState } from "react";
import { prepareProductImageForUpload } from "@/lib/images/compress-image-client";
import { PRODUCT_IMAGE_MAX_DIMENSION } from "@/lib/images/limits";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import {
  deleteProductImageAction,
  uploadProductImageAction,
  updateProductImageAction,
  type ActionState,
} from "@/app/admin/actions/images";
import type { ProductImageRow } from "@/types/database";

const initial: ActionState = {};

type ProductImagesPanelProps = {
  productId: string;
  images: ProductImageRow[];
  imageKitConfigured: boolean;
};

export function ProductImagesPanel({
  productId,
  images,
  imageKitConfigured,
}: ProductImagesPanelProps) {
  const [uploadState, uploadAction, uploading] = useActionState(
    uploadProductImageAction,
    initial,
  );
  const [compressing, setCompressing] = useState(false);
  const [prepareError, setPrepareError] = useState<string | null>(null);

  async function handleUploadSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPrepareError(null);
    const form = event.currentTarget;
    const fileInput = form.elements.namedItem("file");
    const raw =
      fileInput instanceof HTMLInputElement ? fileInput.files?.[0] : undefined;
    if (!raw) {
      setPrepareError("Choose an image file to upload.");
      return;
    }

    setCompressing(true);
    try {
      const prepared = await prepareProductImageForUpload(raw);
      const formData = new FormData(form);
      formData.set("file", prepared, prepared.name);
      uploadAction(formData);
    } catch (error) {
      setPrepareError(
        error instanceof Error ? error.message : "Could not prepare image.",
      );
    } finally {
      setCompressing(false);
    }
  }

  return (
    <Card padding="lg" className="space-y-6">
      <h2 className="text-lg font-semibold text-brand-text">Product images</h2>
      {!imageKitConfigured ? (
        <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-950">
          ImageKit is not configured. Set IMAGEKIT_PUBLIC_KEY, IMAGEKIT_PRIVATE_KEY, and
          IMAGEKIT_URL_ENDPOINT in .env.local to enable uploads.
        </p>
      ) : null}

      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {images.map((img) => (
          <li key={img.id} className="space-y-2 rounded-lg border border-brand-border p-3">
            <div className="relative aspect-[4/3] overflow-hidden rounded-md bg-brand-muted">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={img.image_url} alt={img.alt_text ?? ""} className="h-full w-full object-cover" />
            </div>
            <ImageMetaForm img={img} productId={productId} />
          </li>
        ))}
      </ul>

      {imageKitConfigured ? (
        <form
          onSubmit={handleUploadSubmit}
          encType="multipart/form-data"
          className="space-y-3 border-t border-brand-border pt-4"
        >
          <input type="hidden" name="productId" value={productId} />
          <Input
            label="Upload image"
            name="file"
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            required
          />
          <p className="text-caption text-xs">
            Large photos are resized and compressed in your browser before upload (max 3 MB,
            up to {PRODUCT_IMAGE_MAX_DIMENSION}px). JPEG, PNG, WebP, or GIF.
          </p>
          <Input label="Alt text" name="altText" />
          <Input label="Display order" name="displayOrder" type="number" defaultValue={images.length} />
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="isPrimary" className="h-4 w-4 rounded" />
            Set as primary image
          </label>
          {prepareError || uploadState.error ? (
            <p className="text-sm text-red-700" role="alert">
              {prepareError ?? uploadState.error}
            </p>
          ) : null}
          {uploadState.success ? (
            <p className="text-sm text-emerald-800">Image uploaded.</p>
          ) : null}
          <Button type="submit" disabled={uploading || compressing}>
            {compressing ? "Compressing…" : uploading ? "Uploading…" : "Upload"}
          </Button>
        </form>
      ) : null}
    </Card>
  );
}

function ImageMetaForm({ img, productId }: { img: ProductImageRow; productId: string }) {
  const [state, action, pending] = useActionState(updateProductImageAction, initial);
  const [delState, delAction, delPending] = useActionState(deleteProductImageAction, initial);

  return (
    <div className="space-y-2">
      <form action={action} className="space-y-2 text-sm">
        <input type="hidden" name="id" value={img.id} />
        <input type="hidden" name="productId" value={productId} />
        <Input label="Alt" name="altText" defaultValue={img.alt_text ?? ""} />
        <Input label="Order" name="displayOrder" type="number" defaultValue={img.display_order} />
        <label className="flex items-center gap-2">
          <input type="checkbox" name="isPrimary" defaultChecked={img.is_primary} className="h-4 w-4 rounded" />
          Primary
        </label>
        {state.error ? <p className="text-xs text-red-700">{state.error}</p> : null}
        <Button type="submit" size="sm" variant="secondary" disabled={pending}>
          Update
        </Button>
      </form>
      <form
        action={delAction}
        onSubmit={(e) => {
          if (!confirm("Remove this image?")) e.preventDefault();
        }}
      >
        <input type="hidden" name="id" value={img.id} />
        <input type="hidden" name="productId" value={productId} />
        <Button type="submit" size="sm" variant="ghost" disabled={delPending}>
          Remove
        </Button>
        {delState.error ? <p className="text-xs text-red-700">{delState.error}</p> : null}
      </form>
    </div>
  );
}