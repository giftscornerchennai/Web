"use client";

import { useActionState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { HeroBannerImageField } from "@/components/admin/HeroBannerImageField";
import { saveHeroBannerAction, type ActionState } from "@/app/admin/actions/hero-banners";
import type { HeroBannerRow } from "@/types/database";

const initial: ActionState = {};

type HeroBannerFormProps = {
  banner?: HeroBannerRow;
  imageKitConfigured: boolean;
};

export function HeroBannerForm({ banner, imageKitConfigured }: HeroBannerFormProps) {
  const router = useRouter();
  const [state, action, pending] = useActionState(saveHeroBannerAction, initial);

  useEffect(() => {
    if (state.success) {
      router.push("/hero-banners");
      router.refresh();
    }
  }, [state.success, router]);

  return (
    <form action={action} className="mx-auto max-w-2xl space-y-6">
      {banner ? <input type="hidden" name="id" value={banner.id} /> : null}

      <Input label="Banner name (internal)" name="name" required defaultValue={banner?.name} />
      <Input label="Title (homepage)" name="title" required defaultValue={banner?.title} />
      <Textarea
        label="Subtitle"
        name="subtitle"
        rows={2}
        defaultValue={banner?.subtitle ?? ""}
      />

      <HeroBannerImageField
        label="Desktop image (16:9)"
        urlFieldName="desktopImageUrl"
        variant="desktop"
        existingUrl={banner?.desktop_image_url}
        required
        imageKitConfigured={imageKitConfigured}
      />
      <HeroBannerImageField
        label="Mobile image (4:5)"
        urlFieldName="mobileImageUrl"
        variant="mobile"
        existingUrl={banner?.mobile_image_url}
        required
        imageKitConfigured={imageKitConfigured}
      />

      <Input
        label="Button text"
        name="buttonText"
        defaultValue={banner?.button_text ?? ""}
        placeholder="Shop now"
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="destinationType" className="text-sm font-medium text-brand-text">
            Destination type
          </label>
          <select
            id="destinationType"
            name="destinationType"
            defaultValue={banner?.destination_type ?? "none"}
            className="mt-1 w-full rounded-lg border border-brand-border px-3 py-2 text-sm"
          >
            <option value="none">No link</option>
            <option value="product">Product (slug)</option>
            <option value="category">Category (slug)</option>
            <option value="url">Custom URL</option>
          </select>
        </div>
        <Input
          label="Destination value"
          name="destinationValue"
          defaultValue={banner?.destination_value ?? ""}
          placeholder="slug or https://…"
        />
      </div>

      <Input
        label="Display order"
        name="displayOrder"
        type="number"
        defaultValue={banner?.display_order ?? 0}
      />

      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          name="isActive"
          defaultChecked={banner?.is_active ?? true}
          className="h-4 w-4 rounded"
        />
        Active on homepage
      </label>

      {state.error ? (
        <p className="text-sm text-red-700" role="alert">
          {state.error}
        </p>
      ) : null}

      <div className="flex flex-wrap gap-3">
        <Button type="submit" disabled={pending}>
          {pending ? "Saving…" : banner ? "Save changes" : "Create banner"}
        </Button>
        <Link href="/hero-banners">
          <Button type="button" variant="secondary">
            Cancel
          </Button>
        </Link>
      </div>
    </form>
  );
}