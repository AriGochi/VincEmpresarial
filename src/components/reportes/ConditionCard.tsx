"use client"

import type { LucideIcon } from "lucide-react"
import { cn } from "@/lib/utils"

export type ConditionLevel = 0 | 1 | 2 | 3
// 0 = sin evaluar, 1 = Bien, 2 = Regular, 3 = Mal

interface Level {
  value: ConditionLevel
  label: string
  dotClass: string
  activeCard: string
  activeBorder: string
  activeText: string
  activeIcon: string
}

const LEVELS: Level[] = [
  {
    value: 1,
    label: "Bien",
    dotClass: "bg-emerald-500",
    activeCard: "bg-emerald-50 dark:bg-emerald-950/30",
    activeBorder: "border-emerald-400/60",
    activeText: "text-emerald-700 dark:text-emerald-400",
    activeIcon: "bg-emerald-100 dark:bg-emerald-900/50 text-emerald-600 dark:text-emerald-400",
  },
  {
    value: 2,
    label: "Regular",
    dotClass: "bg-amber-500",
    activeCard: "bg-amber-50 dark:bg-amber-950/30",
    activeBorder: "border-amber-400/60",
    activeText: "text-amber-700 dark:text-amber-400",
    activeIcon: "bg-amber-100 dark:bg-amber-900/50 text-amber-600 dark:text-amber-400",
  },
  {
    value: 3,
    label: "Mal",
    dotClass: "bg-red-500",
    activeCard: "bg-red-50 dark:bg-red-950/30",
    activeBorder: "border-red-400/60",
    activeText: "text-red-700 dark:text-red-400",
    activeIcon: "bg-red-100 dark:bg-red-900/50 text-red-600 dark:text-red-400",
  },
]

interface ConditionCardProps {
  id: string
  label: string
  icon?: LucideIcon
  value: ConditionLevel
  onChange: (v: ConditionLevel) => void
}

export function ConditionCard({
  id,
  label,
  icon: Icon,
  value,
  onChange,
}: ConditionCardProps) {
  const active = LEVELS.find(l => l.value === value) ?? null

  return (
    <div
      className={cn(
        "rounded-lg border p-3.5 transition-all duration-150 space-y-3",
        active
          ? cn(active.activeCard, active.activeBorder)
          : "bg-card border-border"
      )}
    >
      {/* Header */}
      <div className="flex items-center gap-2.5">
        {Icon && (
          <div
            className={cn(
              "flex items-center justify-center w-7 h-7 rounded-md transition-colors",
              active ? active.activeIcon : "bg-muted text-muted-foreground"
            )}
          >
            <Icon className="h-3.5 w-3.5" />
          </div>
        )}
        <span
          className={cn(
            "text-sm font-medium transition-colors",
            active ? active.activeText : "text-foreground"
          )}
        >
          {label}
        </span>
        {value === 0 && (
          <span className="ml-auto text-[10px] text-muted-foreground font-medium uppercase tracking-wide">
            Sin evaluar
          </span>
        )}
      </div>

      {/* Rating pills */}
      <div className="flex gap-1.5">
        {LEVELS.map(level => (
          <button
            key={level.value}
            type="button"
            onClick={() => onChange(value === level.value ? 0 : level.value)}
            className={cn(
              "flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all duration-150 flex-1 justify-center",
              value === level.value
                ? cn(level.dotClass, "text-white shadow-sm")
                : "bg-muted/60 text-muted-foreground hover:bg-muted hover:text-foreground"
            )}
            aria-pressed={value === level.value}
          >
            <span
              className={cn(
                "w-1.5 h-1.5 rounded-full shrink-0",
                value === level.value ? "bg-white/80" : level.dotClass
              )}
            />
            {level.label}
          </button>
        ))}
      </div>
    </div>
  )
}
