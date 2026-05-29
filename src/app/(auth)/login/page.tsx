"use client"

import { useState } from "react"
import { signIn } from "next-auth/react"
import { useRouter } from "next/navigation"
import { Monitor, Loader2, Eye, EyeOff, ChevronDown } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const TEST_ACCOUNTS = [
  { role: "Admin",   email: "admin@gimi.local",   password: "admin123"   },
  { role: "Staff",   email: "staff@gimi.local",   password: "staff123"   },
  { role: "Técnico", email: "tecnico@gimi.local", password: "tecnico123" },
]

const ROLE_STYLE: Record<string, string> = {
  Admin:   "bg-primary/10 text-primary",
  Staff:   "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  Técnico: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
}

export default function LoginPage() {
  const router = useRouter()
  const [email,    setEmail]    = useState("")
  const [password, setPassword] = useState("")
  const [error,    setError]    = useState<string | null>(null)
  const [loading,  setLoading]  = useState(false)
  const [showPwd,  setShowPwd]  = useState(false)
  const [showTest, setShowTest] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setLoading(true)
    const result = await signIn("credentials", { email, password, redirect: false })
    setLoading(false)
    if (result?.error) {
      setError("Credenciales incorrectas. Verifica tu email y contraseña.")
    } else {
      router.push("/dashboard")
    }
  }

  function fillAccount(acc: typeof TEST_ACCOUNTS[0]) {
    setEmail(acc.email)
    setPassword(acc.password)
    setError(null)
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">

      {/* Subtle background texture */}
      <div
        className="fixed inset-0 pointer-events-none opacity-[0.03] dark:opacity-[0.06]"
        style={{
          backgroundImage: "radial-gradient(circle, currentColor 1px, transparent 1px)",
          backgroundSize: "24px 24px",
        }}
      />

      {/* Card */}
      <div className="relative w-full max-w-[400px]">

        {/* Top accent bar */}
        <div className="h-1 w-full rounded-t-2xl bg-gradient-to-r from-primary/40 via-primary to-primary/40" />

        <div className="rounded-b-2xl border border-t-0 border-border bg-card shadow-xl shadow-black/5 dark:shadow-black/20 px-8 py-8 space-y-7">

          {/* Logo + brand */}
          <div className="flex flex-col items-center gap-3 text-center">
            <div className="flex items-center justify-center w-12 h-12 rounded-2xl bg-primary/10 border border-primary/20">
              <Monitor className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h1 className="font-display text-2xl font-bold tracking-tight">
                GIMI
              </h1>
              <p className="text-xs text-muted-foreground mt-0.5">
                Gestión Integral de Mantenimiento Institucional
              </p>
            </div>
          </div>

          {/* Divider */}
          <div className="h-px bg-border" />

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="email" className="text-sm font-medium">
                Correo electrónico
              </Label>
              <Input
                id="email"
                type="email"
                placeholder="usuario@gimi.local"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                autoComplete="email"
                className="h-10"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="password" className="text-sm font-medium">
                Contraseña
              </Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPwd ? "text" : "password"}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  required
                  autoComplete="current-password"
                  className="h-10 pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPwd(v => !v)}
                  tabIndex={-1}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                >
                  {showPwd ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {error && (
              <div className="rounded-lg border border-destructive/25 bg-destructive/5 px-3 py-2.5">
                <p className="text-xs text-destructive leading-snug">{error}</p>
              </div>
            )}

            <Button
              type="submit"
              className="w-full h-10 font-semibold"
              disabled={loading}
            >
              {loading
                ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Verificando…</>
                : "Iniciar sesión"}
            </Button>
          </form>

          {/* Test accounts collapsible */}
          <div className="space-y-2">
            <div className="flex justify-center">
              <button
                type="button"
                onClick={() => setShowTest(v => !v)}
                className="flex items-center gap-1.5 text-xs text-muted-foreground/70 hover:text-muted-foreground transition-colors"
              >
                <ChevronDown
                  className={cn(
                    "h-3.5 w-3.5 transition-transform duration-200",
                    showTest && "rotate-180"
                  )}
                />
                Ver cuentas de prueba
              </button>
            </div>

            <div
              className={cn(
                "grid transition-all duration-300 ease-in-out",
                showTest ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
              )}
            >
              <div className="overflow-hidden">
                <div className="rounded-xl border border-border bg-muted/30 p-3 space-y-1 mt-1">
                  {TEST_ACCOUNTS.map(acc => (
                    <button
                      key={acc.role}
                      type="button"
                      onClick={() => fillAccount(acc)}
                      className="w-full flex items-center justify-between rounded-lg px-3 py-2.5 hover:bg-background transition-colors group text-left"
                    >
                      <div className="space-y-0.5">
                        <span
                          className={cn(
                            "text-[10px] font-bold px-1.5 py-0.5 rounded-full uppercase tracking-wide",
                            ROLE_STYLE[acc.role]
                          )}
                        >
                          {acc.role}
                        </span>
                        <p className="text-xs text-muted-foreground font-mono mt-1">
                          {acc.email}
                        </p>
                      </div>
                      <span className="text-[10px] text-muted-foreground/40 group-hover:text-primary transition-colors">
                        Usar →
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  )
}
