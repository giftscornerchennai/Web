import Link from "next/link";
import { siteConfig } from "@/config/site";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";

export function HomeHeroFallback() {
  return (
    <section className="relative overflow-hidden border-b border-brand-border bg-brand-card">
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-br from-brand-muted via-brand-card to-[#f5ece3]"
        aria-hidden
      />
      <Container className="relative py-14 sm:py-20 lg:py-24">
        <p className="text-sm font-semibold uppercase tracking-wide text-brand-secondary">
          Chennai · Return gifts
        </p>
        <h2 className="text-display mt-3 max-w-3xl text-3xl sm:text-4xl lg:text-5xl">
          Thoughtful return gifts for every celebration
        </h2>
        <p className="text-lead mt-4 max-w-2xl text-lg">{siteConfig.tagline}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/shop">
            <Button size="lg">Shop now</Button>
          </Link>
          <a href={siteConfig.whatsAppUrl} target="_blank" rel="noopener noreferrer">
            <Button size="lg" variant="secondary">
              Contact on WhatsApp
            </Button>
          </a>
        </div>
      </Container>
    </section>
  );
}