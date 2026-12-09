import { Container } from "@/components/ui/Container";
import { EmptyState } from "@/components/ui/EmptyState";
import { SectionHeading } from "@/components/ui/SectionHeading";

type StorefrontPlaceholderProps = {
  title: string;
  description: string;
};

export function StorefrontPlaceholder({
  title,
  description,
}: StorefrontPlaceholderProps) {
  return (
    <Container as="main" id="main-content" className="py-10 sm:py-14">
      <SectionHeading as="h1" title={title} description={description} className="mb-10" />
      <EmptyState
        title="Coming in Milestone 2"
        description="We are building the catalogue, categories, and cart experience next. No product data is shown in this milestone."
      />
    </Container>
  );
}
