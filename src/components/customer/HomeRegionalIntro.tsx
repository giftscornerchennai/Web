import { Container } from "@/components/ui/Container";
import { seoConfig } from "@/lib/seo/config";

export function HomeRegionalIntro() {
  return (
    <Container
      as="section"
      className="border-b border-brand-border bg-brand-card/50 py-6 sm:py-8"
      aria-label="About our return gifts service"
    >
      <p className="text-lead mx-auto max-w-3xl text-center text-sm leading-relaxed text-brand-text sm:text-base">
        {seoConfig.homeIntroVisible}
      </p>
    </Container>
  );
}