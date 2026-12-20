import type { ReactNode } from "react";
import Link from "next/link";
import { cn } from "@/lib/cn";

type PageTitleBarProps = {
  title: string;
  description?: string;
  backHref: string;
  backLabel: string;
  as?: "h1" | "h2" | "h3";
  id?: string;
  action?: ReactNode;
  className?: string;
};

export function BackNavLink({
  href,
  backLabel,
  className,
}: {
  href: string;
  backLabel: string;
  className?: string;
}) {
  return (
    <Link
      href={href}
      aria-label={`Back to ${backLabel}`}
      className={cn(
        "-ml-2 inline-flex shrink-0 items-center justify-center rounded-lg p-2 text-brand-text",
        "hover:bg-brand-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary",
        className,
      )}
    >
      <svg aria-hidden width="22" height="22" viewBox="0 0 24 24" fill="none" className="shrink-0">
        <path
          d="M14.5 6.5 9 12l5.5 5.5"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </Link>
  );
}

export function PageTitleBar({
  title,
  description,
  backHref,
  backLabel,
  as: Heading = "h1",
  id,
  action,
  className = "",
}: PageTitleBarProps) {
  return (
    <div
      className={cn(
        "flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between",
        className,
      )}
    >
      <div className="min-w-0 max-w-2xl">
        <div className="flex items-start gap-1 sm:gap-2">
          <BackNavLink href={backHref} backLabel={backLabel} className="mt-0.5 sm:mt-1" />
          <div className="min-w-0 flex-1">
            <Heading
              id={id}
              className={cn(
                Heading === "h1" ? "text-display text-2xl sm:text-3xl" : "text-title",
                "text-brand-text",
              )}
            >
              {title}
            </Heading>
            {description ? <p className="text-lead mt-2">{description}</p> : null}
          </div>
        </div>
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}