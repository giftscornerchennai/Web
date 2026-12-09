"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

type ShopToolbarProps = {
  basePath: string;
  initialSearch?: string;
  initialSort?: string;
  categorySlug?: string;
};

export function ShopToolbar({
  basePath,
  initialSearch = "",
  initialSort = "newest",
  categorySlug,
}: ShopToolbarProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const q = String(form.get("q") ?? "").trim();
    const sort = String(form.get("sort") ?? "newest");
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (sort && sort !== "newest") params.set("sort", sort);
    if (categorySlug) params.set("category", categorySlug);
    const query = params.toString();
    router.push(query ? `${basePath}?${query}` : basePath);
  }

  function clearFilters() {
    router.push(basePath);
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-end">
      <div className="min-w-0 flex-1 sm:max-w-md">
        <Input
          label="Search products"
          name="q"
          type="search"
          defaultValue={initialSearch}
          placeholder="Search by name"
        />
      </div>
      <div className="w-full sm:w-44">
        <label htmlFor="shop-sort" className="text-sm font-medium text-brand-text">
          Sort
        </label>
        <select
          id="shop-sort"
          name="sort"
          defaultValue={initialSort}
          className="mt-1.5 w-full rounded-lg border border-brand-border bg-brand-card px-3 py-2.5 text-sm"
        >
          <option value="newest">Newest</option>
          <option value="price_asc">Price: low to high</option>
          <option value="price_desc">Price: high to low</option>
        </select>
      </div>
      <div className="flex gap-2">
        <Button type="submit">Apply</Button>
        {(searchParams.get("q") || searchParams.get("sort")) && (
          <Button type="button" variant="secondary" onClick={clearFilters}>
            Clear
          </Button>
        )}
      </div>
    </form>
  );
}