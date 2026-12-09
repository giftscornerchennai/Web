import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type EmptyStateProps = {
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
};

export function EmptyState({
  title,
  description,
  action,
  className = "",
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-lg border border-dashed border-brand-border bg-brand-muted/50 px-6 py-14 text-center",
        className,
      )}
      role="status"
    >
      <p className="text-title text-lg font-semibold text-brand-text">{title}</p>
      {description ? (
        <p className="text-lead mt-2 max-w-md text-base">{description}</p>
      ) : null}
      {action ? <div className="mt-6">{action}</div> : null}
    </div>
  );
}
