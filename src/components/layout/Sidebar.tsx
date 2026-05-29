"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  LayoutDashboard,
  Building2,
  Users,
  BarChart3,
  Monitor,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { ThemeToggle } from "./ThemeToggle"
import { useUIStore } from "@/store/useUIStore"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"

const navItems = [
  { href: "/dashboard", label: "Panel Principal", icon: LayoutDashboard },
  { href: "/edificios", label: "Edificios", icon: Building2 },
  { href: "/personal", label: "Personal", icon: Users },
  { href: "/analiticas", label: "Analíticas", icon: BarChart3 },
]

export function Sidebar() {
  const pathname = usePathname()
  const { sidebarCollapsed, toggleSidebar } = useUIStore()

  return (
    <TooltipProvider delayDuration={0}>
      <aside
        className={cn(
          "sidebar-grid flex flex-col h-full border-r bg-sidebar text-sidebar-foreground transition-all duration-300 ease-in-out overflow-hidden relative",
          sidebarCollapsed ? "w-[60px]" : "w-60"
        )}
      >
        {/* Subtle top accent line */}
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-sidebar-primary to-transparent opacity-60" />

        {/* Logo + toggle */}
        <div
          className={cn(
            "flex items-center border-b border-sidebar-border h-14 shrink-0 transition-all duration-300",
            sidebarCollapsed ? "justify-center px-0" : "px-4 gap-3"
          )}
        >
          {!sidebarCollapsed && (
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="flex items-center justify-center w-7 h-7 rounded-md bg-sidebar-primary/20 shrink-0">
                <Monitor className="h-4 w-4 text-sidebar-primary" />
              </div>
              <span className="font-display font-700 text-base tracking-tight text-sidebar-accent-foreground truncate">
                GIMI
              </span>
            </div>
          )}
          <button
            onClick={toggleSidebar}
            className={cn(
              "rounded-md p-1.5 text-sidebar-foreground/40 hover:text-sidebar-foreground hover:bg-sidebar-accent transition-colors shrink-0",
              sidebarCollapsed ? "" : "ml-auto"
            )}
            aria-label={sidebarCollapsed ? "Expandir menú" : "Colapsar menú"}
          >
            {sidebarCollapsed ? (
              <PanelLeftOpen className="h-3.5 w-3.5" />
            ) : (
              <PanelLeftClose className="h-3.5 w-3.5" />
            )}
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-2 py-5 space-y-0.5 overflow-y-auto">
          {!sidebarCollapsed && (
            <p className="text-[10px] font-semibold uppercase tracking-widest text-sidebar-foreground/30 px-2 pb-2">
              Navegación
            </p>
          )}
          {navItems.map(({ href, label, icon: Icon }) => {
            const isActive =
              pathname === href || pathname.startsWith(href + "/")

            const linkContent = (
              <Link
                key={href}
                href={href}
                className={cn(
                  "group relative flex items-center rounded-md text-sm font-medium transition-all duration-150",
                  sidebarCollapsed
                    ? "justify-center w-full px-0 py-2.5"
                    : "gap-3 px-3 py-2.5",
                  isActive
                    ? "bg-sidebar-primary/15 text-sidebar-primary"
                    : "text-sidebar-foreground/60 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                )}
              >
                {/* Active left indicator */}
                {isActive && !sidebarCollapsed && (
                  <span className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-5 rounded-r-full bg-sidebar-primary" />
                )}
                <Icon
                  className={cn(
                    "shrink-0 transition-colors",
                    sidebarCollapsed ? "h-[18px] w-[18px]" : "h-4 w-4",
                    isActive
                      ? "text-sidebar-primary"
                      : "text-sidebar-foreground/50 group-hover:text-sidebar-accent-foreground"
                  )}
                />
                {!sidebarCollapsed && label}
              </Link>
            )

            if (sidebarCollapsed) {
              return (
                <Tooltip key={href}>
                  <TooltipTrigger asChild>{linkContent}</TooltipTrigger>
                  <TooltipContent side="right" className="font-medium">
                    {label}
                  </TooltipContent>
                </Tooltip>
              )
            }

            return linkContent
          })}
        </nav>

        {/* Footer */}
        <div
          className={cn(
            "border-t border-sidebar-border py-3 flex items-center shrink-0 transition-all duration-300",
            sidebarCollapsed ? "justify-center px-0" : "px-4 justify-between"
          )}
        >
          {!sidebarCollapsed && (
            <span className="font-mono text-[10px] text-sidebar-foreground/25 tracking-wider">
              v1.0.0
            </span>
          )}
          <ThemeToggle />
        </div>
      </aside>
    </TooltipProvider>
  )
}
