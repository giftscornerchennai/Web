import type { Metadata } from "next";
import Link from "next/link";
import { adminListHeroBanners } from "@/services/admin/hero-banner.service";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { HeroBannerDeleteButton } from "@/components/admin/HeroBannerDeleteButton";
import { isAppError } from "@/lib/errors";

export const metadata: Metadata = {
  title: "Hero banners",
  robots: { index: false },
};

export default async function HeroBannersAdminPage() {
  let banners: Awaited<ReturnType<typeof adminListHeroBanners>> = [];
  let schemaMissing = false;
  try {
    banners = await adminListHeroBanners();
  } catch (error) {
    if (isAppError(error) && error.code === "SCHEMA_MISSING") {
      schemaMissing = true;
    } else {
      throw error;
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-brand-text">Hero banners</h1>
          <p className="text-caption mt-1 text-sm">
            Manage homepage carousel slides. Only active banners appear on the storefront.
          </p>
        </div>
        <Link href="/hero-banners/new">
          <Button>Add banner</Button>
        </Link>
      </div>

      {schemaMissing ? (
        <p className="rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950">
          Run{" "}
          <code className="text-xs">supabase/migrations/20260322120000_milestone6_hero_banners.sql</code>{" "}
          in the Supabase SQL Editor, then refresh this page.
        </p>
      ) : null}

      {!schemaMissing && banners.length === 0 ? (
        <p className="text-caption rounded-lg border border-dashed border-brand-border p-8 text-center">
          No banners yet. Create one to replace the default homepage hero.
        </p>
      ) : !schemaMissing ? (
        <div className="overflow-x-auto rounded-xl border border-brand-border bg-brand-card">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-brand-border bg-brand-muted/50 text-brand-text-muted">
              <tr>
                <th className="px-4 py-3 font-medium">Preview</th>
                <th className="px-4 py-3 font-medium">Name</th>
                <th className="px-4 py-3 font-medium">Order</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Updated</th>
                <th className="px-4 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {banners.map((banner) => (
                <tr key={banner.id} className="border-b border-brand-border last:border-0">
                  <td className="px-4 py-3">
                    <div className="flex items-end gap-2">
                      <div
                        className="relative h-10 w-[4.5rem] shrink-0 overflow-hidden rounded bg-brand-muted"
                        title="Desktop 16:9"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={banner.desktop_image_url}
                          alt=""
                          className="h-full w-full object-cover"
                        />
                      </div>
                      {banner.mobile_image_url ? (
                        <div
                          className="relative h-10 w-8 shrink-0 overflow-hidden rounded bg-brand-muted"
                          title="Mobile 4:5"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={banner.mobile_image_url}
                            alt=""
                            className="h-full w-full object-cover"
                          />
                        </div>
                      ) : (
                        <Badge variant="neutral">No mobile</Badge>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-brand-text">{banner.name}</p>
                    <p className="text-caption text-xs">{banner.title}</p>
                  </td>
                  <td className="px-4 py-3 tabular-nums">{banner.display_order}</td>
                  <td className="px-4 py-3">
                    <Badge variant={banner.is_active ? "primary" : "neutral"}>
                      {banner.is_active ? "Active" : "Inactive"}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-caption text-xs">
                    {new Date(banner.updated_at).toLocaleString("en-IN", {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link href={`/hero-banners/${banner.id}/edit`}>
                        <Button size="sm" variant="secondary">
                          Edit
                        </Button>
                      </Link>
                      <HeroBannerDeleteButton id={banner.id} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
    </div>
  );
}