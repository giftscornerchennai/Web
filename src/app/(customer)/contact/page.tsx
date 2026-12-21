import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { siteConfig } from "@/config/site";
import { Button } from "@/components/ui/Button";

import { allProductsLabel } from "@/config/site";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { contactSeoDescription } from "@/lib/seo/config";

export const metadata: Metadata = buildPageMetadata({
  title: "Contact us",
  description: contactSeoDescription(),
  pathname: "/contact",
});

export default function ContactPage() {
  return (
    <main id="main-content">
      <Container className="max-w-2xl py-10 sm:py-12">
        <h1 className="text-display text-3xl">Contact us</h1>
        <p className="text-lead mt-3">
          We reply fastest on WhatsApp. Share your event date, quantity, and budget—we will help
          you shortlist products from our catalogue.
        </p>
        <ul className="mt-6 space-y-2 text-sm">
          <li>
            <strong>WhatsApp:</strong>{" "}
            <a href={siteConfig.whatsAppUrl} className="text-brand-primary hover:underline">
              {siteConfig.phoneDisplay}
            </a>
          </li>
          <li>
            <strong>Instagram:</strong>{" "}
            <a
              href={siteConfig.instagramUrl}
              className="text-brand-primary hover:underline"
              target="_blank"
              rel="noopener noreferrer"
            >
              {siteConfig.instagramHandle}
            </a>
          </li>
        </ul>
        <div className="mt-8 flex flex-wrap gap-3">
          <a href={siteConfig.whatsAppUrl} target="_blank" rel="noopener noreferrer">
            <Button>Chat on WhatsApp</Button>
          </a>
          <Link href="/shop">
            <Button variant="secondary">Browse {allProductsLabel.toLowerCase()}</Button>
          </Link>
        </div>
      </Container>
    </main>
  );
}
