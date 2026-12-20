import { z } from "zod";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ProductAdminForm } from "@/components/admin/ProductAdminForm";
import { adminGetCategory, adminListCategories } from "@/services/admin/category.service";
import { getImageKitServerConfig } from "@/lib/imagekit/server";

type PageProps = {
  searchParams: Promise<{ categoryId?: string }>;
};

export default async function NewProductPage({ searchParams }: PageProps) {
  const { categoryId: rawCategoryId } = await searchParams;
  const categories = await adminListCategories().catch(() => []);
  const imageKitConfigured = Boolean(getImageKitServerConfig());

  let contextCategoryId: string | undefined;
  let contextCategoryName: string | undefined;
  let initialCategoryIds: string[] = [];

  const parsedId = z.string().uuid().safeParse(rawCategoryId?.trim());
  if (parsedId.success) {
    const category = await adminGetCategory(parsedId.data).catch(() => null);
    if (category) {
      contextCategoryId = category.id;
      contextCategoryName = category.name;
      initialCategoryIds = [category.id];
    }
  }

  return (
    <main>
      <SectionHeading
        as="h1"
        title="New product"
        backHref="/products"
        backLabel="products"
        className="mb-8"
      />
      <ProductAdminForm
        categories={categories}
        imageKitConfigured={imageKitConfigured}
        initialCategoryIds={initialCategoryIds}
        contextCategoryId={contextCategoryId}
        contextCategoryName={contextCategoryName}
      />
    </main>
  );
}