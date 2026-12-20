"use client";

import { startTransition, useActionState, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import {
  uploadHeroBannerImageAction,
  type ActionState,
} from "@/app/admin/actions/hero-banners";
import { prepareHeroBannerImageForUpload } from "@/lib/images/compress-image-client";
import {
  heroBannerHelpText,
  type HeroBannerImageVariant,
} from "@/lib/images/hero-banner-spec";
import { cn } from "@/lib/cn";

const initial: ActionState = {};

type HeroBannerImageFieldProps = {
  label: string;
  urlFieldName: string;
  variant: HeroBannerImageVariant;
  existingUrl?: string | null;
  required?: boolean;
  imageKitConfigured: boolean;
};

export function HeroBannerImageField({
  label,
  urlFieldName,
  variant,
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

  const previewAspect =
    variant === "desktop" ? "aspect-video max-h-48" : "aspect-[4/5] max-h-64 max-w-[10rem]";

  async function handleUpload() {
    setLocalError(null);
    const raw = fileRef.current?.files?.[0];
    if (!raw) {
      setLocalError("Choose an image file.");
      return;
    }
    try {
      const prepared = await prepareHeroBannerImageForUpload(raw, variant);
      setPreview(URL.createObjectURL(prepared));
      const fd = new FormData();
      fd.set("file", prepared, prepared.name);
      startTransition(() => {
        uploadAction(fd);
      });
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
      <div
        className={cn(
          "relative w-full overflow-hidden rounded-md bg-brand-muted",
          previewAspect,
        )}
      >
        {resolvedPreview ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={resolvedPreview} alt="" className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full min-h-[6rem] items-center justify-center text-sm text-brand-text-muted">
            No preview
          </div>
        )}
      </div>
      <p className="text-caption text-xs">{heroBannerHelpText(variant)}</p>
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
              accept="image/jpeg,image/png,image/webp"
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
            required={required}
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