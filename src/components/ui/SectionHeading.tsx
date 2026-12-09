import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type SectionHeadingProps = {
  title: string;
  description?: string;
  as?: "h1" | "h2" | "h3";
  id?: string;
  action?: ReactNode;
  className?: string;
};

export function SectionHeading({
  title,
  description,
  as: Heading = "h2",
  id,
  action,
  className = "",
}: SectionHeadingProps) {
  return (
    <div
      className={cn(
        "flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between",
        className,
      )}
    >
      <div className="max-w-2xl">
        <Heading
          id={id}
          className={cn(
            Heading === "h1" ? "text-display" : "text-title",
            "text-brand-text",
          )}
        >
          {title}
        </Heading>
        {description ? (
          <p className="text-lead mt-2">{description}</p>
        ) : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}
