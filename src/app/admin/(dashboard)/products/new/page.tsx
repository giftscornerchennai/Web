import { SectionHeading } from "@/components/ui/SectionHeading";
import { ProductAdminForm } from "@/components/admin/ProductAdminForm";
import { adminListCategories } from "@/services/admin/category.service";
import { getImageKitServerConfig } from "@/lib/imagekit/server";

export default async function NewProductPage() {
  const categories = await adminListCategories().catch(() => []);
  const imageKitConfigured = Boolean(getImageKitServerConfig());

  return (
    <main>
      <SectionHeading as="h1" title="New product" className="mb-8" />
      <ProductAdminForm categories={categories} imageKitConfigured={imageKitConfigured} />
    </main>
  );
}