"use client";

import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { cn } from "@/lib/cn";

type HeaderSearchProps = {
  onAfterSubmit?: () => void;
  /** Mobile: icon toggles the field; desktop keeps the field visible. */
  collapsible?: boolean;
  /** Controlled expand state (mobile header bar). */
  expanded?: boolean;
  onExpandedChange?: (expanded: boolean) => void;
  className?: string;
};

function SearchIcon() {
  return (
    <svg aria-hidden width="20" height="20" viewBox="0 0 24 24" fill="none" className="shrink-0">
      <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2" />
      <path d="M20 20l-3.5-3.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function HeaderSearch({
  onAfterSubmit,
  collapsible = false,
  expanded: expandedProp,
  onExpandedChange,
  className,
}: HeaderSearchProps) {
  const router = useRouter();
  const [expandedInternal, setExpandedInternal] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const fieldId = useId().replace(/:/g, "");

  const controlled = expandedProp !== undefined;
  const expanded = controlled ? expandedProp : expandedInternal;

  function setExpanded(next: boolean) {
    if (!controlled) setExpandedInternal(next);
    onExpandedChange?.(next);
  }

  useEffect(() => {
    if (!collapsible || !expanded) return;
    const frame = window.requestAnimationFrame(() => {
      inputRef.current?.focus();
    });
    return () => window.cancelAnimationFrame(frame);
  }, [collapsible, expanded]);

  useEffect(() => {
    if (!collapsible || !expanded) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setExpanded(false);
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [collapsible, expanded]);

  function submitSearch(form: HTMLFormElement) {
    const fd = new FormData(form);
    const q = String(fd.get("q") ?? "").trim();
    router.push(q ? `/shop?q=${encodeURIComponent(q)}` : "/shop");
    onAfterSubmit?.();
    if (collapsible) setExpanded(false);
  }

  const compactBar = collapsible;

  const formClassName = compactBar
    ? "flex h-10 w-full min-w-0 items-center gap-1"
    : "flex h-11 w-full max-w-xs min-w-0 items-center";

  const inputClassName = cn(
    "min-w-0 w-full rounded-lg border border-brand-border bg-brand-page text-sm outline-none focus:border-brand-primary",
    compactBar ? "h-10 flex-1 px-2.5 py-0 text-[0.8125rem]" : "h-11 py-0 pl-10 pr-3",
  );

  const searchForm = (
    <form
      className={cn(formClassName, className)}
      onSubmit={(e) => {
        e.preventDefault();
        submitSearch(e.currentTarget);
      }}
    >
      <label htmlFor={fieldId} className="sr-only">
        Search products
      </label>
      {compactBar ? (
        <span
          className="pointer-events-none hidden shrink-0 text-brand-text-muted sm:inline-flex"
          aria-hidden
        >
          <SearchIcon />
        </span>
      ) : null}
      {compactBar ? (
        <input
          ref={inputRef}
          id={fieldId}
          name="q"
          type="search"
          placeholder="Search products…"
          className={inputClassName}
          autoComplete="off"
        />
      ) : (
        <div className="relative min-w-0 flex-1">
          <span
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-brand-text-muted"
            aria-hidden
          >
            <SearchIcon />
          </span>
          <input
            ref={inputRef}
            id={fieldId}
            name="q"
            type="search"
            placeholder="Search products…"
            className={inputClassName}
            autoComplete="off"
          />
        </div>
      )}
      {collapsible ? (
        <button
          type="button"
          className={cn(
            "inline-flex shrink-0 items-center justify-center rounded-lg text-brand-text-muted hover:bg-brand-muted/80 hover:text-brand-text",
            compactBar ? "h-10 w-10" : "h-11 w-11",
          )}
          aria-label="Close search"
          onClick={() => setExpanded(false)}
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

  if (expanded) {
    return searchForm;
  }

  return (
    <button
      type="button"
      className={cn(
        "inline-flex h-10 w-10 items-center justify-center rounded-lg text-brand-text",
        "hover:bg-brand-muted/80",
        className,
      )}
      aria-label="Search products"
      aria-expanded={false}
      onClick={() => setExpanded(true)}
    >
      <SearchIcon />
    </button>
  );
}