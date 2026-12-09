import type { TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label: string;
  error?: string;
};

export function Textarea({
  label,
  error,
  id,
  className = "",
  ...props
}: TextareaProps) {
  const inputId = id ?? props.name;
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={inputId} className="text-sm font-medium text-brand-text">
        {label}
      </label>
      <textarea
        id={inputId}
        className={cn(
          "min-h-28 w-full rounded-lg border border-brand-border bg-brand-card px-3 py-2.5 text-sm text-brand-text shadow-brand-soft",
          "placeholder:text-brand-text-muted",
          "focus-visible:border-brand-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-brand-primary",
          error && "border-red-600",
          className,
        )}
        {...props}
      />
      {error ? (
        <p className="text-sm text-red-700" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
