import type { Metadata } from "next";
import { Container } from "@/components/ui/Container";
import { siteConfig } from "@/config/site";

import { buildPageMetadata } from "@/lib/seo/metadata";
import { regionalServiceLine } from "@/lib/seo/config";

export const metadata: Metadata = buildPageMetadata({
  title: "About Giftscornerchennai",
  description: `About ${siteConfig.legalName} — customised return gifts and party favours in Chennai. ${regionalServiceLine}`,
  pathname: "/about",
});

export default function AboutPage() {
  return (
    <main id="main-content">
      <Container className="prose prose-sm max-w-3xl py-10 sm:py-12">
        <h1 className="text-display text-3xl text-brand-text">About {siteConfig.legalName}</h1>
        <p className="text-lead mt-4 text-lg">
          We help families and businesses in Chennai choose return gifts that feel personal,
          polished, and celebration-ready.
        </p>
        <p>
          From weddings and baby showers to corporate events, we focus on quality materials,
          thoughtful packaging, and bulk-friendly pricing tiers. Tell us your theme and quantity
          on WhatsApp—we will guide you to the right picks.
        </p>
      </Container>
    </main>
  );
}