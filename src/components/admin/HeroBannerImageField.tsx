"use client";

import { useRef, useState } from "react";
import { useActionState } from "react";
import { Button } from "@/components/ui/Button";
import {
  uploadHeroBannerImageAction,
  type ActionState,
} from "@/app/admin/actions/hero-banners";
import { prepareProductImageForUpload } from "@/lib/images/compress-image-client";
import { PRODUCT_IMAGE_MAX_DIMENSION } from "@/lib/images/limits";

const initial: ActionState = {};

type HeroBannerImageFieldProps = {
  label: string;
  urlFieldName: string;
  existingUrl?: string | null;
  required?: boolean;
  imageKitConfigured: boolean;
};

export function HeroBannerImageField({
  label,
  urlFieldName,
  existingUrl,
  required = false,
  imageKitConfigured,
}: HeroBannerImageFieldProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(existingUrl ?? null);
  const [storedUrl, setStoredUrl] = useState(existingUrl ?? "");
  const [localError, setLocalError] = useState<string | null>(null);
  const [uploadState, uploadAction, uploading] = useActionState(
    uploadHeroBannerImageAction,
    initial,
  );

  const resolvedUrl = uploadState.url ?? storedUrl;
  const resolvedPreview = preview ?? uploadState.url ?? storedUrl ?? null;

  async function handleUpload() {
    setLocalError(null);
    const raw = fileRef.current?.files?.[0];
    if (!raw) {
      setLocalError("Choose an image file.");
      return;
    }
    try {
      const prepared = await prepareProductImageForUpload(raw);
      setPreview(URL.createObjectURL(prepared));
      const fd = new FormData();
      fd.set("file", prepared, prepared.name);
      uploadAction(fd);
    } catch (error) {
      setLocalError(error instanceof Error ? error.message : "Could not prepare image.");
    }
  }

  return (
    <div className="space-y-3 rounded-lg border border-brand-border p-4">
      <input type="hidden" name={urlFieldName} value={resolvedUrl} readOnly required={required} />
      <p className="text-sm font-medium text-brand-text">{label}</p>
      {!imageKitConfigured ? (
        <p className="text-sm text-amber-900">Configure ImageKit in .env.local to upload.</p>
      ) : null}
      <div className="relative aspect-[21/9] max-h-48 overflow-hidden rounded-md bg-brand-muted">
        {resolvedPreview ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={resolvedPreview} alt="" className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-brand-text-muted">
            No preview
          </div>
        )}
      </div>
      <p className="text-caption text-xs">
        Max {PRODUCT_IMAGE_MAX_DIMENSION}px wide recommended. JPEG, PNG, WebP, or GIF.
      </p>
      {imageKitConfigured ? (
        <div className="flex flex-wrap items-end gap-2">
          <div className="min-w-0 flex-1">
            <label className="text-sm font-medium text-brand-text" htmlFor={`file-${urlFieldName}`}>
              {required ? "Image (required)" : "Image (optional)"}
            </label>
            <input
              ref={fileRef}
              id={`file-${urlFieldName}`}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              className="mt-1 block w-full text-sm"
            />
          </div>
          <Button type="button" disabled={uploading} size="sm" onClick={handleUpload}>
            {uploading ? "Uploading…" : "Upload to ImageKit"}
          </Button>
        </div>
      ) : (
        <label className="block text-sm">
          Image URL
          <input
            name={urlFieldName}
            defaultValue={storedUrl}
            className="mt-1 w-full rounded-lg border border-brand-border px-3 py-2"
            onChange={(e) => {
              setStoredUrl(e.target.value);
              setPreview(e.target.value || null);
            }}
          />
        </label>
      )}
      {localError || uploadState.error ? (
        <p className="text-sm text-red-700" role="alert">
          {localError ?? uploadState.error}
        </p>
      ) : null}
      {uploadState.success ? (
        <p className="text-sm text-emerald-800">Uploaded. Save the banner below.</p>
      ) : null}
    </div>
  );
}