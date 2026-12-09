import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";

type BadgeVariant = "neutral" | "accent" | "primary";

const variants: Record<BadgeVariant, string> = {
  neutral: "bg-brand-muted text-brand-text border-brand-border",
  accent: "bg-brand-secondary/20 text-brand-text border-brand-secondary/40",
  primary: "bg-brand-primary/10 text-brand-primary border-brand-primary/25",
};

type BadgeProps = HTMLAttributes<HTMLSpanElement> & {
  children: ReactNode;
  variant?: BadgeVariant;
};

export function Badge({
  children,
  variant = "neutral",
  className = "",
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium",
        variants[variant],
        className,
      )}
      {...props}
    >
      {children}
    </span>
  );
}
