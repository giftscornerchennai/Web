"use client";

import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";

export default function CustomerRouteError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const isNetwork =
    /could not reach the catalogue service|fetch failed|network/i.test(error.message ?? "");

  return (
    <Container as="main" id="main-content" className="py-14">
      <h1 className="text-title text-brand-text">
        {isNetwork ? "Catalogue temporarily unavailable" : "Something went wrong"}
      </h1>
      <p className="text-lead mt-2 max-w-lg text-brand-text-muted">
        {isNetwork
          ? "We could not load products from the catalogue right now. Check your connection and try again in a moment."
          : "Please try again, or return to the homepage."}
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        <Button onClick={() => reset()}>Try again</Button>
        <Link
          href="/"
          className="inline-flex items-center justify-center rounded-lg border border-brand-border bg-brand-card px-4 py-2.5 text-sm font-medium text-brand-text shadow-brand-soft transition-colors hover:bg-brand-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary"
        >
          Home
        </Link>
      </div>
    </Container>
  );
}