import { Icon, type IconName } from "./icons";

type StatColor = "indigo" | "blue" | "primary" | "green" | "amber" | "red" | "purple" | "gray";

const primaryStat = { bg: "bg-primary/10", icon: "text-primary-text", border: "border-primary/20" };

const colorStyles: Record<StatColor, { bg: string; icon: string; border: string }> = {
  indigo: primaryStat,
  blue: primaryStat,
  primary: primaryStat,
  green: { bg: "bg-success/10", icon: "text-success", border: "border-success/20" },
  amber: { bg: "bg-warning/10", icon: "text-warning", border: "border-warning/20" },
  red: { bg: "bg-danger/10", icon: "text-danger", border: "border-danger/20" },
  purple: { bg: "bg-black/5", icon: "text-foreground", border: "border-border" },
  gray: { bg: "bg-black/5", icon: "text-muted", border: "border-border" },
};

interface StatCardProps {
  label: string;
  value: string | number;
  icon: IconName;
  color?: StatColor;
  trend?: { value: string; up?: boolean };
  subtext?: string;
  className?: string;
}

export const StatCard = ({
  label,
  value,
  icon,
  color = "indigo",
  trend,
  subtext,
  className = "",
}: StatCardProps) => {
  const styles = colorStyles[color];
  return (
    <div className={`rounded-neu border border-border bg-surface p-5 shadow-raised ${className}`}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-muted">{label}</p>
          <p className="mt-1 text-3xl font-semibold text-foreground">{value}</p>
          {trend && (
            <p className="mt-1.5 flex items-center gap-1 text-sm">
              <Icon name={trend.up ? "trendingUp" : "trendingDown"} size={14} className={trend.up ? "text-success" : "text-danger"} />
              <span className={trend.up ? "text-success" : "text-danger"}>{trend.value}</span>
            </p>
          )}
          {subtext && <p className="mt-1 text-xs text-muted">{subtext}</p>}
        </div>
        <div className={`rounded-neu-sm p-3 ${styles.bg}`}>
          <Icon name={icon} size={22} className={styles.icon} />
        </div>
      </div>
    </div>
  );
};

StatCard.displayName = "StatCard";
