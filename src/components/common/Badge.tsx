import type { ReactNode } from "react";

export type BadgeVariant = "green" | "amber" | "gray" | "indigo" | "red" | "blue";

const styles: Record<BadgeVariant, string> = {
  green: "bg-success/10 text-success",
  amber: "bg-warning/10 text-warning",
  gray: "bg-black/10 text-foreground",
  indigo: "bg-primary/10 text-primary-text",
  red: "bg-danger/10 text-danger",
  blue: "bg-primary/10 text-primary-text",
};

export default function Badge({
  variant = "gray",
  children,
}: {
  variant?: BadgeVariant;
  children: ReactNode;
}) {
  return (
    <span
      className={`inline-flex items-center rounded-neu-sm px-2.5 py-0.5 text-xs font-medium ${styles[variant]}`}
    >
      {children}
    </span>
  );
}
