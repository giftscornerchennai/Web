import { SectionHeading } from "@/components/ui/SectionHeading";
import { CategoryManager } from "@/components/admin/CategoryManager";
import { adminListCategories } from "@/services/admin/category.service";

export default async function AdminCategoriesPage() {
  let categories: Awaited<ReturnType<typeof adminListCategories>> = [];
  let error: string | null = null;
  try {
    categories = await adminListCategories();
  } catch {
    error = "Could not load categories. Check admin login and Milestone 4 RLS policies.";
  }

  return (
    <main>
      <SectionHeading
        as="h1"
        title="Categories"
        description="Wedding, birthday, baby shower, pooja, festivals, and more."
        className="mb-8"
      />
      {error ? (
        <p className="mb-6 text-sm text-red-700" role="alert">
          {error}
        </p>
      ) : null}
      <CategoryManager categories={categories} />
    </main>
  );
}