import { notFound } from "next/navigation";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ProductAdminForm } from "@/components/admin/ProductAdminForm";
import { ProductDeleteForm } from "@/components/admin/ProductDeleteForm";
import {
  adminGetProductDetail,
  adminLoadProductExtras,
} from "@/services/admin/product.service";
import { adminListCategories } from "@/services/admin/category.service";
import { getImageKitServerConfig } from "@/lib/imagekit/server";

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function EditProductPage({ params }: PageProps) {
  const { id } = await params;
  const [product, categories, extras] = await Promise.all([
    adminGetProductDetail(id),
    adminListCategories().catch(() => []),
    adminLoadProductExtras(id).catch(() => ({ images: [], tiers: [] })),
  ]);

  if (!product) notFound();

  const imageKitConfigured = Boolean(getImageKitServerConfig());

  return (
    <main>
      <SectionHeading as="h1" title="Edit product" className="mb-8" />
      <ProductAdminForm
        product={product}
        categories={categories}
        images={extras.images}
        tiers={extras.tiers}
        imageKitConfigured={imageKitConfigured}
      />
      <ProductDeleteForm productId={product.id} productName={product.name} />
    </main>
  );
}