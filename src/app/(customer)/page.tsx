import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { HomeHeroSection } from "@/components/customer/HomeHeroSection";
import { HomeSeoIntro } from "@/components/customer/HomeSeoIntro";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { seoConfig } from "@/lib/seo/config";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { CategoryCard } from "@/components/customer/CategoryCard";
import { ProductGrid } from "@/components/customer/ProductGrid";
import {
  getFeaturedProductsSafe,
  getRecentProductsSafe,
  getStorefrontCategoriesSafe,
} from "@/services/storefront.service";

export const metadata: Metadata = buildPageMetadata({
  title: seoConfig.homeTitle,
  description: seoConfig.homeDescription,
  pathname: "/",
  absoluteTitle: true,
});

export default async function HomePage() {
  const [categories, featured, recent] = await Promise.all([
    getStorefrontCategoriesSafe(),
    getFeaturedProductsSafe(),
    getRecentProductsSafe(),
  ]);

  return (
    <main id="main-content">
      <HomeHeroSection />
      <HomeSeoIntro categories={categories} />

      <Container as="section" className="py-14 sm:py-16" aria-labelledby="categories-heading">
        <SectionHeading
          id="categories-heading"
          title="Shop by category"
          description="Explore return-gift ideas curated for weddings, birthdays, and more."
        />
        {categories.length === 0 ? (
          <p className="text-caption">Categories will appear here once added in admin.</p>
        ) : (
          <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {categories.map((cat) => (
              <li key={cat.id}>
                <CategoryCard category={cat} />
              </li>
            ))}
          </ul>
        )}
      </Container>

      {featured.length > 0 ? (
        <Container
          as="section"
          className="border-t border-brand-border py-14 sm:py-16"
          aria-labelledby="featured-heading"
        >
          <SectionHeading
            id="featured-heading"
            title="Featured products"
            description="Hand-picked favourites from our catalogue."
          />
          <div className="mt-8">
            <ProductGrid products={featured} />
          </div>
        </Container>
      ) : null}

      <Container
        as="section"
        className="border-t border-brand-border py-14 sm:py-16"
        aria-labelledby="recent-heading"
      >
        <SectionHeading
          id="recent-heading"
          title="Recently added"
          description="The latest published gifts in our collection."
        />
        {recent.length === 0 ? (
          <p className="text-caption">Published products will appear here.</p>
        ) : (
          <div className="mt-8">
            <ProductGrid products={recent} />
          </div>
        )}
        <div className="mt-8 text-center">
          <Link href="/shop">
            <Button variant="secondary">View all products</Button>
          </Link>
        </div>
      </Container>

      <Container
        as="section"
        className="border-t border-brand-border bg-brand-muted/40 py-14 sm:py-16"
        aria-labelledby="why-heading"
      >
        <h2 id="why-heading" className="text-center text-2xl font-semibold text-brand-text">
          Why choose us
        </h2>
        <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { title: "Customised return gifts", body: "Personalisation options for names, themes, and packaging." },
            { title: "Bulk order support", body: "MOQ-friendly tiers and quantity pricing for events." },
            { title: "Budget-friendly options", body: "Curated picks across price points—no compromise on polish." },
            { title: "Chennai-based business", body: "Local team you can reach on WhatsApp for quick answers." },
          ].map((item) => (
            <li
              key={item.title}
              className="rounded-xl border border-brand-border bg-brand-card p-5 shadow-brand-soft"
            >
              <h3 className="font-semibold text-brand-text">{item.title}</h3>
              <p className="text-caption mt-2 text-sm">{item.body}</p>
            </li>
          ))}
        </ul>
      </Container>
    </main>
  );
}
