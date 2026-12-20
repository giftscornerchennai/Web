import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageTitleBar } from "@/components/ui/PageTitleBar";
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
      <PageTitleBar
        title="Edit banner"
        backHref="/hero-banners"
        backLabel="hero banners"
      />
      <HeroBannerForm banner={banner} imageKitConfigured={imageKitConfigured} />
    </div>
  );
}