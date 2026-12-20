"use client";

import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { cn } from "@/lib/cn";

type HeaderSearchProps = {
  onAfterSubmit?: () => void;
  /** Mobile: icon toggles the field; desktop/tablet keeps the field visible. */
  collapsible?: boolean;
};

function SearchIcon() {
  return (
    <svg aria-hidden width="20" height="20" viewBox="0 0 24 24" fill="none" className="shrink-0">
      <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2" />
      <path d="M20 20l-3.5-3.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function HeaderSearch({ onAfterSubmit, collapsible = false }: HeaderSearchProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const fieldId = useId().replace(/:/g, "");

  useEffect(() => {
    if (!collapsible || !open) return;
    const frame = window.requestAnimationFrame(() => {
      inputRef.current?.focus();
    });
    return () => window.cancelAnimationFrame(frame);
  }, [collapsible, open]);

  useEffect(() => {
    if (!collapsible || !open) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [collapsible, open]);

  function submitSearch(form: HTMLFormElement) {
    const fd = new FormData(form);
    const q = String(fd.get("q") ?? "").trim();
    router.push(q ? `/shop?q=${encodeURIComponent(q)}` : "/shop");
    onAfterSubmit?.();
    if (collapsible) setOpen(false);
  }

  const formClassName = collapsible
    ? "flex w-[min(calc(100vw-2rem),20rem)] items-center gap-2 rounded-lg border border-brand-border bg-brand-card p-1.5 shadow-brand-soft"
    : "flex w-full max-w-xs items-center gap-2";

  const searchForm = (
    <form
      className={formClassName}
      onSubmit={(e) => {
        e.preventDefault();
        submitSearch(e.currentTarget);
      }}
    >
      <label htmlFor={fieldId} className="sr-only">
        Search products
      </label>
      <input
        ref={inputRef}
        id={fieldId}
        name="q"
        type="search"
        placeholder="Search…"
        className="min-w-0 flex-1 rounded-md border border-brand-border bg-brand-page px-3 py-2 text-sm"
      />
      {collapsible ? (
        <button
          type="button"
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md text-brand-text-muted hover:bg-brand-muted hover:text-brand-text"
          aria-label="Close search"
          onClick={() => setOpen(false)}
        >
          <svg aria-hidden width="18" height="18" viewBox="0 0 24 24" fill="none">
            <path
              d="M6 6l12 12M18 6 6 18"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        </button>
      ) : null}
    </form>
  );

  if (!collapsible) {
    return searchForm;
  }

  return (
    <div className="relative flex items-center">
      {!open ? (
        <button
          type="button"
          className={cn(
            "inline-flex h-11 w-11 items-center justify-center rounded-lg border border-brand-border bg-brand-card text-brand-text",
            "hover:bg-brand-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary",
          )}
          aria-label="Search products"
          aria-expanded={false}
          onClick={() => setOpen(true)}
        >
          <SearchIcon />
        </button>
      ) : (
        <div className="absolute right-0 top-0 z-50">{searchForm}</div>
      )}
    </div>
  );
}