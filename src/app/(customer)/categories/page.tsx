import type { Metadata } from "next";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { CategoryCard } from "@/components/customer/CategoryCard";
import { getStorefrontCategoriesSafe } from "@/services/storefront.service";

import { buildPageMetadata } from "@/lib/seo/metadata";
import { categoriesIndexSeoDescription } from "@/lib/seo/config";

export const metadata: Metadata = buildPageMetadata({
  title: "Return gift categories",
  description: categoriesIndexSeoDescription(),
  pathname: "/categories",
});

export default async function CategoriesPage() {
  const categories = await getStorefrontCategoriesSafe();

  return (
    <main id="main-content">
      <Container className="py-10 sm:py-12">
        <SectionHeading
          title="Categories"
          description="Find return gifts by occasion and theme."
        />
        {categories.length === 0 ? (
          <p className="text-caption mt-8">No active categories yet.</p>
        ) : (
          <ul className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {categories.map((cat) => (
              <li key={cat.id}>
                <CategoryCard category={cat} />
              </li>
            ))}
          </ul>
        )}
      </Container>
    </main>
  );
}