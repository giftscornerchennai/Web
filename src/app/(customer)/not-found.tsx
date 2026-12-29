import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { EmptyState } from "@/components/ui/EmptyState";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: true },
};

export default function CustomerNotFound() {
  return (
    <main id="main-content">
      <Container className="py-10 sm:py-12">
        <EmptyState
          title="Page not found"
          description="This category, product, or page does not exist or is no longer available."
          action={
            <Link
              href="/shop"
              className="inline-flex items-center justify-center rounded-lg bg-brand-primary px-4 py-2 text-sm font-semibold text-white shadow-brand-soft transition hover:opacity-95"
            >
              Browse all products
            </Link>
          }
        />
      </Container>
    </main>
  );
}