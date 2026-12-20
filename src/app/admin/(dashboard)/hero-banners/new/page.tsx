import type { Metadata } from "next";
import { PageTitleBar } from "@/components/ui/PageTitleBar";
import { HeroBannerForm } from "@/components/admin/HeroBannerForm";
import { getImageKitServerConfig } from "@/lib/imagekit/server";

export const metadata: Metadata = {
  title: "New hero banner",
  robots: { index: false },
};

export default function NewHeroBannerPage() {
  const imageKitConfigured = Boolean(getImageKitServerConfig());

  return (
    <div className="space-y-6">
      <PageTitleBar
        title="Add hero banner"
        backHref="/hero-banners"
        backLabel="hero banners"
      />
      <HeroBannerForm imageKitConfigured={imageKitConfigured} />
    </div>
  );
}