import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { getDashboardStats } from "@/services/admin/dashboard.service";

export default async function AdminDashboardPage() {
  let stats = {
    totalProducts: 0,
    publishedProducts: 0,
    draftProducts: 0,
    totalCategories: 0,
  };
  let statsError: string | null = null;

  try {
    stats = await getDashboardStats();
  } catch {
    statsError =
      "Could not load stats. Sign in as admin and apply Milestone 4 RLS in Supabase if writes fail.";
  }

  return (
    <main>
      <SectionHeading
        as="h1"
        title="Dashboard"
        description="Catalogue overview for Giftscornerchennai admin."
      />

      {statsError ? (
        <p className="mt-4 text-sm text-amber-900" role="alert">
          {statsError}
        </p>
      ) : null}

      <dl className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <dt className="text-caption">Total products</dt>
          <dd className="mt-1 text-3xl font-semibold text-brand-text tabular-nums">
            {stats.totalProducts}
          </dd>
        </Card>
        <Card>
          <dt className="text-caption">Published</dt>
          <dd className="mt-1 text-3xl font-semibold text-brand-text tabular-nums">
            {stats.publishedProducts}
          </dd>
        </Card>
        <Card>
          <dt className="text-caption">Drafts</dt>
          <dd className="mt-1 text-3xl font-semibold text-brand-text tabular-nums">
            {stats.draftProducts}
          </dd>
        </Card>
        <Card>
          <dt className="text-caption">Categories</dt>
          <dd className="mt-1 text-3xl font-semibold text-brand-text tabular-nums">
            {stats.totalCategories}
          </dd>
        </Card>
      </dl>

      <div className="mt-10 flex flex-wrap gap-3">
        <Link href="/products/new">
          <Button>Add product</Button>
        </Link>
        <Link href="/products">
          <Button variant="secondary">Manage products</Button>
        </Link>
        <Link href="/categories">
          <Button variant="secondary">Manage categories</Button>
        </Link>
      </div>
    </main>
  );
}