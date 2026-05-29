import type { LucideIcon } from "lucide-react"
import { cn } from "@/lib/utils"

interface StatsCardProps {
  title: string
  value: number | string
  description?: string
  icon: LucideIcon
  iconColor?: string
  accentColor?: string
  trend?: {
    value: number
    label: string
    positive?: boolean
  }
}

export function StatsCard({
  title,
  value,
  description,
  icon: Icon,
  iconColor = "text-primary",
  accentColor = "bg-primary",
  trend,
}: StatsCardProps) {
  return (
    <div className="relative flex overflow-hidden rounded-lg bg-card border border-border shadow-sm hover:shadow-md transition-shadow duration-200">
      {/* Left accent bar */}
      <div className={cn("w-1 shrink-0 rounded-l-lg", accentColor)} />

      <div className="flex items-center gap-4 px-5 py-4 w-full">
        {/* Icon */}
        <div
          className={cn(
            "flex items-center justify-center w-10 h-10 rounded-lg shrink-0",
            iconColor.replace("text-", "bg-").replace(/\)$/, "/10)")
              .replace("bg-primary/10)", "bg-primary/10")
          )}
          style={{
            backgroundColor: iconColor.includes("primary")
              ? "oklch(var(--primary) / 0.1)"
              : iconColor.includes("amber")
              ? "rgb(245 158 11 / 0.1)"
              : iconColor.includes("emerald")
              ? "rgb(16 185 129 / 0.1)"
              : "oklch(var(--primary) / 0.1)",
          }}
        >
          <Icon className={cn("h-5 w-5", iconColor)} />
        </div>

        {/* Content */}
        <div className="min-w-0 flex-1">
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider truncate">
            {title}
          </p>
          <p className="text-3xl font-display font-bold tracking-tight text-foreground leading-tight mt-0.5">
            {value}
          </p>
          {description && (
            <p className="text-xs text-muted-foreground mt-0.5">{description}</p>
          )}
          {trend && (
            <p
              className={cn(
                "text-xs font-medium mt-0.5",
                trend.positive !== false
                  ? "text-emerald-600 dark:text-emerald-400"
                  : "text-destructive"
              )}
            >
              {trend.value > 0 ? "▲" : "▼"} {Math.abs(trend.value)}%{" "}
              {trend.label}
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
