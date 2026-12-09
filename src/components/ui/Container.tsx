import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";

type ContainerProps = HTMLAttributes<HTMLDivElement> & {
  children: ReactNode;
  as?: "div" | "main" | "section";
  width?: "default" | "narrow";
};

export function Container({
  children,
  className = "",
  as: Tag = "div",
  width = "default",
  ...props
}: ContainerProps) {
  return (
    <Tag
      className={cn(
        "mx-auto w-full px-4 sm:px-6",
        width === "default" ? "max-w-7xl" : "max-w-3xl",
        className,
      )}
      {...props}
    >
      {children}
    </Tag>
  );
}
