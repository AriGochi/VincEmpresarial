import Link from "next/link"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import {
  ClipboardList,
  Clock,
  CheckCircle2,
  Plus,
  TrendingUp,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { StatsCard } from "@/components/dashboard/StatsCard"
import { ReportsFilters } from "@/components/dashboard/ReportsFilters"
import { DashboardClient } from "@/components/dashboard/DashboardClient"
import { ExportButton } from "@/components/dashboard/ExportButton"

async function getStats() {
  const [total, pendientes, enProceso, atendidosRecientes] = await Promise.all([
    prisma.reporte.count({ where: { isDraft: false } }),
    prisma.reporte.count({ where: { estado: "PENDIENTE", isDraft: false } }),
    prisma.reporte.count({ where: { estado: "EN_PROCESO", isDraft: false } }),
    prisma.reporte.count({
      where: {
        estado: "ATENDIDO",
        isDraft: false,
        fechaResolucion: {
          gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
        },
      },
    }),
  ])
  return { total, pendientes, enProceso, atendidosRecientes }
}

export default async function DashboardPage() {
  await auth()
  const stats = await getStats()

  return (
    <div className="h-full flex flex-col gap-6">
      {/* Page header */}
      <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
            Panel Principal
          </p>
          <h1 className="font-display text-2xl font-bold tracking-tight">
            Gestión de Reportes
          </h1>
        </div>
        <Button asChild className="gap-2 self-start sm:self-auto shadow-sm shrink-0">
          <Link href="/reportes/nuevo">
            <Plus className="h-4 w-4" />
            Nuevo reporte
          </Link>
        </Button>
      </div>

      {/* Main 2-column layout */}
      <div className="flex-1 flex flex-col lg:flex-row gap-5 min-h-0">

        {/* Left: Reports table (takes most space) */}
        <div className="flex-1 min-w-0 flex flex-col rounded-xl border border-border bg-card shadow-sm overflow-hidden">
          <div className="flex items-center justify-between px-5 py-3.5 border-b border-border bg-muted/20 shrink-0">
            <div>
              <h2 className="font-display font-semibold text-sm">
                Reportes activos
              </h2>
              <p className="text-[11px] text-muted-foreground mt-0.5">
                {stats.total} registros totales
              </p>
            </div>
            <ExportButton />
          </div>
          <div className="px-4 py-3 border-b border-border shrink-0">
            <ReportsFilters />
          </div>
          <div className="flex-1 overflow-auto">
            <DashboardClient />
          </div>
        </div>

        {/* Right: Stats + info panel */}
        <div className="lg:w-72 xl:w-80 flex flex-col gap-4 shrink-0">

          {/* Stats stack */}
          <div className="space-y-3">
            <p className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground px-0.5">
              Resumen
            </p>
            <StatsCard
              title="Total reportes"
              value={stats.total}
              icon={ClipboardList}
              iconColor="text-primary"
              accentColor="bg-primary"
            />
            <StatsCard
              title="Pendientes"
              value={stats.pendientes}
              description="Requieren atención"
              icon={Clock}
              iconColor="text-amber-500"
              accentColor="bg-amber-500"
            />
            <StatsCard
              title="En proceso"
              value={stats.enProceso}
              description="Siendo atendidos"
              icon={TrendingUp}
              iconColor="text-blue-500"
              accentColor="bg-blue-500"
            />
            <StatsCard
              title="Resueltos (7 días)"
              value={stats.atendidosRecientes}
              description="Últimos 7 días"
              icon={CheckCircle2}
              iconColor="text-emerald-500"
              accentColor="bg-emerald-500"
            />
          </div>

          {/* Quick actions */}
          <div className="rounded-xl border border-border bg-card p-4 space-y-3">
            <p className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
              Acciones rápidas
            </p>
            <Button asChild variant="outline" className="w-full justify-start gap-3 h-9 text-sm">
              <Link href="/reportes/nuevo">
                <Plus className="h-4 w-4 text-primary" />
                Nuevo reporte
              </Link>
            </Button>
            <Button asChild variant="outline" className="w-full justify-start gap-3 h-9 text-sm">
              <Link href="/reportes">
                <ClipboardList className="h-4 w-4 text-muted-foreground" />
                Ver todos los reportes
              </Link>
            </Button>
          </div>

          {/* Resolution indicator */}
          <div className="rounded-xl border border-border bg-card p-4 space-y-3">
            <p className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
              Tasa de atención
            </p>
            <div>
              <div className="flex items-baseline justify-between mb-2">
                <span className="font-display text-2xl font-bold text-foreground">
                  {stats.atendidosRecientes}
                </span>
                <span className="text-xs text-muted-foreground">de {stats.total} total</span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-muted overflow-hidden">
                <div
                  className="h-full rounded-full bg-emerald-500 transition-all duration-700"
                  style={{
                    width: `${stats.total > 0 ? Math.min(100, Math.round((stats.atendidosRecientes / stats.total) * 100)) : 0}%`,
                  }}
                />
              </div>
              <p className="text-[11px] text-muted-foreground mt-1.5">
                Resueltos en los últimos 7 días
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

