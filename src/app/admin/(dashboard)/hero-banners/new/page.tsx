import type { Metadata } from "next";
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
      <h1 className="text-2xl font-semibold text-brand-text">Add hero banner</h1>
      <HeroBannerForm imageKitConfigured={imageKitConfigured} />
    </div>
  );
}