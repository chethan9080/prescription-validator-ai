import { cn } from "@/lib/utils";
import { Shield, AlertTriangle, XOctagon } from "lucide-react";

type Status = "safe" | "warning" | "critical";

const statusConfig = {
  safe: {
    label: "Safe",
    icon: Shield,
    className: "bg-status-safe-bg text-status-safe border-status-safe/20",
  },
  warning: {
    label: "Warning",
    icon: AlertTriangle,
    className: "bg-status-warning-bg text-status-warning border-status-warning/20",
  },
  critical: {
    label: "Critical",
    icon: XOctagon,
    className: "bg-status-critical-bg text-status-critical border-status-critical/20",
  },
};

export function StatusBadge({ status, size = "md" }: { status: Status; size?: "sm" | "md" | "lg" }) {
  const config = statusConfig[status];
  const Icon = config.icon;
  const sizeClasses = {
    sm: "text-xs px-2 py-0.5 gap-1",
    md: "text-sm px-3 py-1 gap-1.5",
    lg: "text-base px-4 py-1.5 gap-2",
  };

  return (
    <span className={cn("inline-flex items-center font-semibold rounded-full border", config.className, sizeClasses[size])}>
      <Icon className={cn(size === "sm" ? "w-3 h-3" : size === "md" ? "w-4 h-4" : "w-5 h-5")} />
      {config.label}
    </span>
  );
}
