import Link from "next/link";
import { cn } from "@/lib/cn";

type PaginationProps = {
  page: number;
  totalPages: number;
  makeHref: (page: number) => string;
};

export function Pagination({ page, totalPages, makeHref }: PaginationProps) {
  if (totalPages <= 1) return null;

  const pages = Array.from({ length: totalPages }, (_, i) => i + 1).filter(
    (p) => p === 1 || p === totalPages || Math.abs(p - page) <= 1,
  );

  return (
    <nav className="flex flex-wrap items-center justify-center gap-2" aria-label="Pagination">
      {page > 1 ? (
        <PageLink href={makeHref(page - 1)} label="Previous page">
          ← Prev
        </PageLink>
      ) : null}
      {pages.map((p, idx) => {
        const prev = pages[idx - 1];
        const gap = prev != null && p - prev > 1;
        return (
          <span key={p} className="flex items-center gap-2">
            {gap ? <span className="text-brand-text-muted">…</span> : null}
            <PageLink href={makeHref(p)} label={`Page ${p}`} active={p === page}>
              {p}
            </PageLink>
          </span>
        );
      })}
      {page < totalPages ? (
        <PageLink href={makeHref(page + 1)} label="Next page">
          Next →
        </PageLink>
      ) : null}
    </nav>
  );
}

function PageLink({
  href,
  label,
  children,
  active,
}: {
  href: string;
  label: string;
  children: React.ReactNode;
  active?: boolean;
}) {
  return (
    <Link
      href={href}
      aria-label={label}
      aria-current={active ? "page" : undefined}
      className={cn(
        "inline-flex min-h-10 min-w-10 items-center justify-center rounded-lg px-3 text-sm font-medium",
        active
          ? "bg-brand-primary text-white"
          : "border border-brand-border bg-brand-card text-brand-text hover:bg-brand-muted",
      )}
    >
      {children}
    </Link>
  );
}