import type { ReactNode } from "react";
import { Icon, type IconName } from "./icons";

interface Tab {
  id: string;
  label: string;
  icon?: IconName;
  disabled?: boolean;
  badge?: string | number;
}

interface TabsProps {
  tabs: Tab[];
  activeTab: string;
  onChange: (tabId: string) => void;
  className?: string;
  variant?: "line" | "enclosed" | "soft";
}

export const Tabs = ({
  tabs,
  activeTab,
  onChange,
  className = "",
  variant = "line",
}: TabsProps) => {
  const variantStyles = {
    line: "border-b border-border",
    enclosed: "bg-surface shadow-raised-sm rounded-neu p-1",
    soft: "bg-transparent",
  };

  const tabStyles = {
    line: (active: boolean) =>
      `px-4 py-3 text-sm font-medium transition-colors border-b-2 -mb-px ${
        active ? "border-primary text-primary-text" : "border-transparent text-muted hover:text-foreground"
      }`,
    enclosed: (active: boolean) =>
      `px-4 py-2 text-sm font-medium rounded-neu-sm transition-all ${
        active
          ? "bg-surface text-primary-text shadow-pressed-sm"
          : "text-muted hover:text-foreground shadow-raised-sm"
      }`,
    soft: (active: boolean) =>
      `px-4 py-2 text-sm font-medium rounded-neu-sm transition-colors ${
        active ? "bg-primary/10 text-primary-text" : "text-muted hover:text-foreground hover:bg-black/5"
      }`,
  };

  return (
    <div className={className} role="tablist">
      <div className={variantStyles[variant]}>
        {tabs.map((tab) => (
          <button
            key={tab.id}
            role="tab"
            aria-selected={activeTab === tab.id}
            aria-controls={`panel-${tab.id}`}
            id={`tab-${tab.id}`}
            disabled={tab.disabled}
            onClick={() => !tab.disabled && onChange(tab.id)}
            className={`
              flex items-center gap-2
              disabled:opacity-50 disabled:cursor-not-allowed
              ${tabStyles[variant](activeTab === tab.id)}
            `}
          >
            {tab.icon && <Icon name={tab.icon} size={16} />}
            {tab.label}
            {tab.badge !== undefined && (
              <span className="ml-1.5 rounded-full bg-black/10 px-1.5 py-0.5 text-xs font-medium text-foreground">
                {tab.badge}
              </span>
            )}
          </button>
        ))}
      </div>
    </div>
  );
};

interface TabPanelProps {
  id: string;
  children: ReactNode;
  className?: string;
}

export const TabPanel = ({ id, children, className = "" }: TabPanelProps) => (
  <div role="tabpanel" id={`panel-${id}`} className={`mt-4 ${className}`}>
    {children}
  </div>
);

Tabs.displayName = "Tabs";
TabPanel.displayName = "TabPanel";
