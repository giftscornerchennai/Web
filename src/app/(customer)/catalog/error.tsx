"use client";

import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";

export default function CatalogError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <Container as="main" className="py-10">
      <h1 className="text-title text-brand-text">Something went wrong</h1>
      <p className="text-lead mt-2">Please try again.</p>
      <Button className="mt-6" onClick={() => reset()}>
        Retry
      </Button>
    </Container>
  );
}
