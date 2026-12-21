import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { HomeHeroSection } from "@/components/customer/HomeHeroSection";
import { HomeRegionalIntro } from "@/components/customer/HomeRegionalIntro";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { seoConfig } from "@/lib/seo/config";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ProductGrid } from "@/components/customer/ProductGrid";
import { getFeaturedProductsSafe, getRecentProductsSafe } from "@/services/storefront.service";

export const metadata: Metadata = buildPageMetadata({
  title: seoConfig.homeTitle,
  description: seoConfig.homeDescription,
  pathname: "/",
  absoluteTitle: true,
});

export default async function HomePage() {
  const [featured, recent] = await Promise.all([
    getFeaturedProductsSafe(),
    getRecentProductsSafe(),
  ]);

  return (
    <main id="main-content">
      <h1 className="sr-only">{seoConfig.homeTitle}</h1>
      <HomeHeroSection />
      <HomeRegionalIntro />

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
        aria-labelledby="trending-heading"
      >
        <SectionHeading
          id="trending-heading"
          title="Trending Collections"
          description="Popular picks and fresh finds from our catalogue."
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
