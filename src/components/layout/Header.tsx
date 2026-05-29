"use client"

import { signOut } from "next-auth/react"
import { Bell, LogOut, User, Menu, ChevronDown } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"
import { Sidebar } from "./Sidebar"
import { cn } from "@/lib/utils"

interface HeaderProps {
  userName?: string | null
  userEmail?: string | null
  userRole?: string | null
}

function getInitials(name?: string | null): string {
  if (!name) return "U"
  return name
    .split(" ")
    .map(n => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase()
}

const roleLabels: Record<string, string> = {
  ADMIN: "Administrador",
  STAFF: "Personal",
  TECNICO: "Técnico",
}

const roleBadgeClass: Record<string, string> = {
  ADMIN: "bg-primary/10 text-primary",
  STAFF: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  TECNICO: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
}

export function Header({ userName, userEmail, userRole }: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 flex h-14 items-center gap-3 border-b bg-background/90 px-4 backdrop-blur-sm">
      {/* Mobile sidebar trigger */}
      <Sheet>
        <SheetTrigger asChild>
          <Button variant="ghost" size="icon" className="lg:hidden shrink-0">
            <Menu className="h-5 w-5" />
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="p-0 w-60">
          <Sidebar />
        </SheetContent>
      </Sheet>

      <div className="flex-1" />

      {/* Notifications */}
      <Button
        variant="ghost"
        size="icon"
        className="relative h-8 w-8 text-muted-foreground hover:text-foreground"
      >
        <Bell className="h-4 w-4" />
        <span className="absolute top-1.5 right-1.5 h-1.5 w-1.5 rounded-full bg-primary" />
      </Button>

      {/* Divider */}
      <div className="h-5 w-px bg-border" />

      {/* User menu */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button className="flex items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-muted transition-colors outline-none">
            <Avatar className="h-7 w-7 shrink-0">
              <AvatarFallback className="bg-primary text-primary-foreground text-[10px] font-bold font-display">
                {getInitials(userName)}
              </AvatarFallback>
            </Avatar>
            <div className="hidden sm:flex flex-col items-start leading-tight">
              <span className="text-xs font-semibold text-foreground max-w-[100px] truncate">
                {userName ?? "Usuario"}
              </span>
              {userRole && (
                <span
                  className={cn(
                    "text-[10px] font-medium rounded-sm px-1 leading-tight mt-0.5",
                    roleBadgeClass[userRole] ?? "text-muted-foreground"
                  )}
                >
                  {roleLabels[userRole] ?? userRole}
                </span>
              )}
            </div>
            <ChevronDown className="h-3 w-3 text-muted-foreground hidden sm:block" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          <DropdownMenuLabel className="pb-1">
            <p className="font-semibold text-sm">{userName ?? "Usuario"}</p>
            <p className="text-xs text-muted-foreground font-normal truncate">
              {userEmail}
            </p>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem>
            <User className="mr-2 h-4 w-4" />
            Perfil
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            className="text-destructive focus:text-destructive"
            onClick={() => signOut({ callbackUrl: "/login" })}
          >
            <LogOut className="mr-2 h-4 w-4" />
            Cerrar sesión
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </header>
  )
}
