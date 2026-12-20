import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { PageTitleBar } from "@/components/ui/PageTitleBar";

type SectionHeadingProps = {
  title: string;
  description?: string;
  as?: "h1" | "h2" | "h3";
  id?: string;
  action?: ReactNode;
  backHref?: string;
  backLabel?: string;
  className?: string;
};

export function SectionHeading({
  title,
  description,
  as: Heading = "h2",
  id,
  action,
  backHref,
  backLabel,
  className = "",
}: SectionHeadingProps) {
  if (backHref && backLabel) {
    return (
      <PageTitleBar
        title={title}
        description={description}
        backHref={backHref}
        backLabel={backLabel}
        as={Heading}
        id={id}
        action={action}
        className={className}
      />
    );
  }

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
