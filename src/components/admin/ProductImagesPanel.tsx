"use client";

import { startTransition, useActionState, useEffect, useState } from "react";
import { ProductImageFocalPicker } from "@/components/admin/ProductImageFocalPicker";
import { DEFAULT_FOCAL, focalObjectPosition } from "@/lib/images/focal-point";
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
import { cn } from "@/lib/cn";

const initial: ActionState = {};

const downloadLinkClass = cn(
  "inline-flex items-center justify-center rounded-lg font-medium shadow-brand-soft transition-colors",
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary",
  "bg-brand-card text-brand-text border border-brand-border hover:bg-brand-muted",
  "px-3 py-1.5 text-sm",
);

type ProductImagesPanelProps = {
  productId: string;
  productSlug: string;
  images: ProductImageRow[];
  imageKitConfigured: boolean;
  imageFocalEnabled: boolean;
};

export function ProductImagesPanel({
  productId,
  productSlug,
  images,
  imageKitConfigured,
  imageFocalEnabled,
}: ProductImagesPanelProps) {
  const [uploadState, uploadAction, uploading] = useActionState(
    uploadProductImageAction,
    initial,
  );
  const [compressing, setCompressing] = useState(false);
  const [prepareError, setPrepareError] = useState<string | null>(null);
  const [preparedFile, setPreparedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [uploadFocalX, setUploadFocalX] = useState(DEFAULT_FOCAL);
  const [uploadFocalY, setUploadFocalY] = useState(DEFAULT_FOCAL);

  useEffect(() => {
    return () => {
      if (previewUrl?.startsWith("blob:")) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    setPrepareError(null);
    const raw = event.target.files?.[0];
    if (!raw) {
      setPreparedFile(null);
      if (previewUrl?.startsWith("blob:")) URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
      return;
    }

    setCompressing(true);
    try {
      const prepared = await prepareProductImageForUpload(raw);
      setPreparedFile(prepared);
      if (previewUrl?.startsWith("blob:")) URL.revokeObjectURL(previewUrl);
      setPreviewUrl(URL.createObjectURL(prepared));
      setUploadFocalX(DEFAULT_FOCAL);
      setUploadFocalY(DEFAULT_FOCAL);
    } catch (error) {
      setPreparedFile(null);
      if (previewUrl?.startsWith("blob:")) URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
      setPrepareError(
        error instanceof Error ? error.message : "Could not prepare image.",
      );
    } finally {
      setCompressing(false);
    }
  }

  async function handleUploadSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPrepareError(null);
    if (!preparedFile) {
      setPrepareError("Choose an image file and wait for compression to finish.");
      return;
    }

    const form = event.currentTarget;
    const formData = new FormData(form);
    formData.set("file", preparedFile, preparedFile.name);
    formData.set("focalX", String(uploadFocalX));
    formData.set("focalY", String(uploadFocalY));
    startTransition(() => {
      uploadAction(formData);
    });
  }

  return (
    <Card padding="lg" className="space-y-6">
      <h2 className="text-lg font-semibold text-brand-text">Product images</h2>
      {!imageFocalEnabled ? (
        <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-950">
          Image positioning is not saved yet — run{" "}
          <code className="text-xs">supabase/migrations/20260323120000_product_image_focal.sql</code>{" "}
          in Supabase SQL Editor, then reload the API schema cache (Settings → API). Uploads still
          work; focal previews are ignored until the migration is applied.
        </p>
      ) : null}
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
              <img
                src={img.image_url}
                alt={img.alt_text ?? ""}
                className="h-full w-full object-cover"
                style={{
                  objectPosition: focalObjectPosition(
                    img.focal_x ?? DEFAULT_FOCAL,
                    img.focal_y ?? DEFAULT_FOCAL,
                  ),
                }}
              />
            </div>
            <ImageMetaForm
              img={img}
              productId={productId}
              productSlug={productSlug}
              imageFocalEnabled={imageFocalEnabled}
            />
          </li>
        ))}
      </ul>

      {imageKitConfigured ? (
        <form
          key={`upload-${images.length}`}
          onSubmit={handleUploadSubmit}
          encType="multipart/form-data"
          className="space-y-3 border-t border-brand-border pt-4"
        >
          <input type="hidden" name="productId" value={productId} />
          <input type="hidden" name="productSlug" value={productSlug} />
          <Input
            label="Upload image"
            name="file"
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            required
            onChange={handleFileChange}
            disabled={compressing}
          />
          <p className="text-caption text-xs">
            Large photos are resized and compressed in your browser before upload (max 3 MB,
            up to {PRODUCT_IMAGE_MAX_DIMENSION}px). JPEG, PNG, WebP, or GIF.
          </p>
          {previewUrl && imageFocalEnabled ? (
            <ProductImageFocalPicker
              imageSrc={previewUrl}
              focalX={uploadFocalX}
              focalY={uploadFocalY}
              onFocalChange={(x, y) => {
                setUploadFocalX(x);
                setUploadFocalY(y);
              }}
            />
          ) : null}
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
          <Button type="submit" disabled={uploading || compressing || !preparedFile}>
            {compressing ? "Compressing…" : uploading ? "Uploading…" : "Upload"}
          </Button>
        </form>
      ) : null}
    </Card>
  );
}

function ImageMetaForm({
  img,
  productId,
  productSlug,
  imageFocalEnabled,
}: {
  img: ProductImageRow;
  productId: string;
  productSlug: string;
  imageFocalEnabled: boolean;
}) {
  const [state, action, pending] = useActionState(updateProductImageAction, initial);
  const [delState, delAction, delPending] = useActionState(deleteProductImageAction, initial);
  const [focalX, setFocalX] = useState(img.focal_x ?? DEFAULT_FOCAL);
  const [focalY, setFocalY] = useState(img.focal_y ?? DEFAULT_FOCAL);

  return (
    <div className="space-y-2">
      <form action={action} className="space-y-2 text-sm">
        <input type="hidden" name="id" value={img.id} />
        <input type="hidden" name="productId" value={productId} />
        <input type="hidden" name="productSlug" value={productSlug} />
        <input type="hidden" name="focalX" value={focalX} />
        <input type="hidden" name="focalY" value={focalY} />
        {imageFocalEnabled ? (
          <ProductImageFocalPicker
            imageSrc={img.image_url}
            focalX={focalX}
            focalY={focalY}
            onFocalChange={(x, y) => {
              setFocalX(x);
              setFocalY(y);
            }}
          />
        ) : null}
        <Input label="Alt" name="altText" defaultValue={img.alt_text ?? ""} />
        <Input label="Order" name="displayOrder" type="number" defaultValue={img.display_order} />
        <label className="flex items-center gap-2">
          <input type="checkbox" name="isPrimary" defaultChecked={img.is_primary} className="h-4 w-4 rounded" />
          Primary
        </label>
        {state.error ? <p className="text-xs text-red-700">{state.error}</p> : null}
        {state.success ? (
          <p className="text-xs text-emerald-800">Saved (alt, order, primary, and position).</p>
        ) : null}
        <Button type="submit" size="sm" variant="secondary" disabled={pending}>
          {pending ? "Saving…" : "Save"}
        </Button>
      </form>
      <div className="flex flex-wrap items-center gap-2">
        {img.image_url ? (
          <a
            href={`/api/product-images/${img.id}/download`}
            download
            className={downloadLinkClass}
            aria-label={`Download image for ${productSlug}`}
          >
            Download
          </a>
        ) : null}
        <form
          action={delAction}
          className="inline"
          onSubmit={(e) => {
            if (!confirm("Remove this image?")) e.preventDefault();
          }}
        >
          <input type="hidden" name="id" value={img.id} />
          <input type="hidden" name="productId" value={productId} />
          <input type="hidden" name="productSlug" value={productSlug} />
          <Button type="submit" size="sm" variant="ghost" disabled={delPending}>
            Remove
          </Button>
          {delState.error ? <p className="text-xs text-red-700">{delState.error}</p> : null}
        </form>
      </div>
    </div>
  );
}