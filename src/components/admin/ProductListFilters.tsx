"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import type { CategoryRow } from "@/types/database";

type ProductListFiltersProps = {
  categories: CategoryRow[];
};

export function ProductListFilters({ categories }: ProductListFiltersProps) {
  const router = useRouter();
  const params = useSearchParams();
  const categoryId = params.get("categoryId") ?? "";
  const addProductHref = categoryId
    ? `/products/new?categoryId=${encodeURIComponent(categoryId)}`
    : "/products/new";

  function apply(formData: FormData) {
    const next = new URLSearchParams();
    const q = String(formData.get("q") ?? "").trim();
    const category = String(formData.get("categoryId") ?? "");
    const published = String(formData.get("published") ?? "all");
    if (q) next.set("q", q);
    if (category) next.set("categoryId", category);
    if (published !== "all") next.set("published", published);
    router.push(`/products?${next.toString()}`);
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        apply(new FormData(e.currentTarget));
      }}
      className="mb-6 grid gap-3 rounded-xl border border-brand-border bg-brand-card p-4 sm:grid-cols-4"
    >
      <Input
        label="Search"
        name="q"
        defaultValue={params.get("q") ?? ""}
        placeholder="Name, slug, SKU"
        className="sm:col-span-2"
      />
      <div>
        <label htmlFor="categoryId" className="text-sm font-medium text-brand-text">
          Category
        </label>
        <select
          id="categoryId"
          name="categoryId"
          defaultValue={params.get("categoryId") ?? ""}
          className="mt-1 w-full rounded-lg border border-brand-border px-3 py-2 text-sm"
        >
          <option value="">All</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor="published" className="text-sm font-medium text-brand-text">
          Status
        </label>
        <select
          id="published"
          name="published"
          defaultValue={params.get("published") ?? "all"}
          className="mt-1 w-full rounded-lg border border-brand-border px-3 py-2 text-sm"
        >
          <option value="all">All</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
        </select>
      </div>
      <div className="flex items-end gap-2 sm:col-span-4">
        <Button type="submit">Filter</Button>
        <Link href="/products">
          <Button type="button" variant="secondary">
            Reset
          </Button>
        </Link>
        <Link href={addProductHref} className="ml-auto">
          <Button type="button">Add product</Button>
        </Link>
      </div>
    </form>
  );
}