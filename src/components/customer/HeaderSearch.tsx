"use client";

import { useRouter } from "next/navigation";

export function HeaderSearch() {
  const router = useRouter();

  return (
    <form
      className="flex w-full max-w-xs items-center gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        const q = String(fd.get("q") ?? "").trim();
        router.push(q ? `/shop?q=${encodeURIComponent(q)}` : "/shop");
      }}
    >
      <label htmlFor="header-search" className="sr-only">
        Search products
      </label>
      <input
        id="header-search"
        name="q"
        type="search"
        placeholder="Search…"
        className="min-w-0 flex-1 rounded-lg border border-brand-border bg-brand-page px-3 py-2 text-sm"
      />
    </form>
  );
}