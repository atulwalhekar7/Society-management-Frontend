import type { ReactNode } from "react";
import { Icon, type IconName } from "./icons";

interface EmptyStateProps {
  icon?: IconName;
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}

export const EmptyState = ({
  icon = "file",
  title,
  description,
  action,
  className = "",
}: EmptyStateProps) => {
  return (
    <div className={`rounded-neu border border-border bg-surface p-10 text-center shadow-raised ${className}`}>
      <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-surface text-muted">
        <Icon name={icon} size={28} />
      </div>
      <h3 className="text-lg font-medium text-foreground">{title}</h3>
      {description && <p className="mt-1 text-sm text-muted">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
};

EmptyState.displayName = "EmptyState";
