import { notFound } from "next/navigation";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ProductAdminForm } from "@/components/admin/ProductAdminForm";
import { ProductCreatedBanner } from "@/components/admin/ProductCreatedBanner";
import { ProductDeleteForm } from "@/components/admin/ProductDeleteForm";
import {
  adminGetProductDetail,
  adminLoadProductExtras,
} from "@/services/admin/product.service";
import { adminGetCategory, adminListCategories } from "@/services/admin/category.service";
import { getImageKitServerConfig } from "@/lib/imagekit/server";

type PageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ created?: string; categoryId?: string }>;
};

export default async function EditProductPage({ params, searchParams }: PageProps) {
  const { id } = await params;
  const sp = await searchParams;
  const [product, categories, extras] = await Promise.all([
    adminGetProductDetail(id),
    adminListCategories().catch(() => []),
    adminLoadProductExtras(id).catch(() => ({
      images: [],
      tiers: [],
      imageFocalEnabled: false,
      mrpEnabled: false,
    })),
  ]);

  if (!product) notFound();

  const imageKitConfigured = Boolean(getImageKitServerConfig());

  let createdBanner: { categoryId: string; categoryName: string } | null = null;
  if (sp.created === "1" && sp.categoryId) {
    const category = await adminGetCategory(sp.categoryId).catch(() => null);
    if (category) {
      createdBanner = { categoryId: category.id, categoryName: category.name };
    }
  }

  return (
    <main>
      <SectionHeading
        as="h1"
        title="Edit product"
        backHref="/products"
        backLabel="products"
        className="mb-8"
      />
      {createdBanner ? (
        <ProductCreatedBanner
          categoryId={createdBanner.categoryId}
          categoryName={createdBanner.categoryName}
        />
      ) : null}
      <ProductAdminForm
        product={product}
        categories={categories}
        images={extras.images}
        tiers={extras.tiers}
        imageKitConfigured={imageKitConfigured}
        imageFocalEnabled={extras.imageFocalEnabled}
        mrpEnabled={extras.mrpEnabled}
      />
      <ProductDeleteForm productId={product.id} productName={product.name} />
    </main>
  );
}