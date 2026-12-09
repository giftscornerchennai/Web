import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { HeroBannerForm } from "@/components/admin/HeroBannerForm";
import { adminGetHeroBanner } from "@/services/admin/hero-banner.service";
import { getImageKitServerConfig } from "@/lib/imagekit/server";

type PageProps = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const banner = await adminGetHeroBanner(id);
  return {
    title: banner ? `Edit ${banner.name}` : "Edit banner",
    robots: { index: false },
  };
}

export default async function EditHeroBannerPage({ params }: PageProps) {
  const { id } = await params;
  const banner = await adminGetHeroBanner(id);
  if (!banner) notFound();

  const imageKitConfigured = Boolean(getImageKitServerConfig());

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold text-brand-text">Edit banner</h1>
      <HeroBannerForm banner={banner} imageKitConfigured={imageKitConfigured} />
    </div>
  );
}