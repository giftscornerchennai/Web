import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Container } from "@/components/ui/Container";
import { ProductDetailClient } from "@/components/customer/ProductDetailClient";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { JsonLd } from "@/components/seo/JsonLd";
import { buildProductMetadata } from "@/lib/seo/metadata";
import { breadcrumbJsonLd, productJsonLd } from "@/lib/seo/json-ld";
import { ProductGrid } from "@/components/customer/ProductGrid";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { getCachedStorefrontProductDetail } from "@/lib/catalog/cached-product-detail";
import { allProductsLabel } from "@/config/site";
import {
  getStorefrontProductCategories,
  getStorefrontRelatedProducts,
} from "@/services/storefront.service";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getCachedStorefrontProductDetail(slug);
  if (!product) {
    return {
      title: "Page not found",
      robots: { index: false, follow: true },
    };
  }

  const primary = product.images?.find((i) => i.isPrimary) ?? product.images?.[0];
  return buildProductMetadata({
    name: product.name,
    slug: product.slug,
    shortDescription: product.shortDescription,
    description: product.description,
    imageUrl: primary?.imageUrl,
  });
}

export default async function ProductDetailRoute({ params }: PageProps) {
  const { slug } = await params;
  const product = await getCachedStorefrontProductDetail(slug);
  if (!product) notFound();

  const categories = await getStorefrontProductCategories(product.id);
  const primaryCategory = categories[0];
  const related = await getStorefrontRelatedProducts(
    product.id,
    primaryCategory?.slug,
    4,
  );

  const breadcrumbItems = [
    { label: "Home", href: "/" },
    { label: allProductsLabel, href: "/shop" },
    ...(primaryCategory
      ? [{ label: primaryCategory.name, href: `/category/${primaryCategory.slug}` }]
      : []),
    { label: product.name },
  ];

  const breadcrumbSchema = breadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: allProductsLabel, path: "/shop" },
    ...(primaryCategory
      ? [{ name: primaryCategory.name, path: `/category/${primaryCategory.slug}` }]
      : []),
    { name: product.name, path: `/product/${product.slug}` },
  ]);

  const jsonLd = productJsonLd({
    name: product.name,
    slug: product.slug,
    description: product.shortDescription ?? product.description,
    images: (product.images ?? []).map((i) => i.imageUrl),
    sku: product.sku,
    availabilityStatus: product.availabilityStatus,
    minimumOrderQuantity: product.minimumOrderQuantity,
    pricingTiers: product.pricingTiers ?? [],
  });

  return (
    <main id="main-content">
      <JsonLd data={[breadcrumbSchema, jsonLd]} />
      <Container className="py-6 sm:py-8">
        <Breadcrumbs items={breadcrumbItems} />
      </Container>
      <Container className="pb-10 sm:pb-12">
        <ProductDetailClient
          product={product}
          categoryLabel={primaryCategory?.name}
        />
      </Container>
      {related.length > 0 ? (
        <Container as="section" className="border-t border-brand-border pb-12 pt-10">
          <SectionHeading
            title="More in this category"
            description={
              primaryCategory
                ? `Related ${primaryCategory.name} return gifts you may like.`
                : "Related return gifts you may like."
            }
          />
          <div className="mt-8">
            <ProductGrid products={related} />
          </div>
        </Container>
      ) : null}
    </main>
  );
}