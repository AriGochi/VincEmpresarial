"use client"

import { useState, useCallback } from "react"
import {
  ClipboardList,
  Clock,
  PlayCircle,
  CheckCircle2,
  TrendingUp,
  Timer,
  Loader2,
  Download,
  Building2,
  LayoutGrid,
} from "lucide-react"
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { presetRange, type AnaliticasData } from "@/lib/analiticas"

type Preset = "7d" | "30d" | "90d" | "all"

const PRESET_LABELS: Record<Preset, string> = {
  "7d": "7 días",
  "30d": "30 días",
  "90d": "90 días",
  all: "Todo",
}

/* Palette matching new teal primary */
const CHART_COLORS = [
  "oklch(0.58 0.19 195)",   // teal primary
  "oklch(0.65 0.17 155)",   // green
  "oklch(0.72 0.18 75)",    // amber
  "oklch(0.60 0.20 30)",    // orange
  "oklch(0.55 0.18 280)",   // violet
  "oklch(0.58 0.22 240)",   // blue
]

const HEX_COLORS = [
  "#7c6fcf", "#5bb89a", "#d4a85a",
  "#d47a6a", "#b87cc4", "#6a9fd4",
]

interface KpiMetric {
  label: string
  value: string | number
  sub?: string
  icon: React.ElementType
  color: string
}

interface Props {
  initialData: AnaliticasData
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function ChartTooltipStyle(props: any) {
  return (
    <div className="rounded-lg border border-border bg-popover px-3 py-2 shadow-md text-xs">
      {props.label && (
        <p className="font-medium text-muted-foreground mb-1">{props.label}</p>
      )}
      {props.payload?.map((entry: { name: string; value: number; color: string }, i: number) => (
        <p key={i} className="font-semibold" style={{ color: entry.color }}>
          {entry.name}: {entry.value}
        </p>
      ))}
    </div>
  )
}

export function AnaliticasClient({ initialData }: Props) {
  const [preset, setPreset] = useState<Preset>("30d")
  const [data, setData] = useState<AnaliticasData>(initialData)
  const [loading, setLoading] = useState(false)

  const changePreset = useCallback(async (next: Preset) => {
    setPreset(next)
    setLoading(true)
    const { desde, hasta } = presetRange(next)
    try {
      const res = await fetch(
        `/api/analiticas?desde=${encodeURIComponent(desde.toISOString())}&hasta=${encodeURIComponent(hasta.toISOString())}`
      )
      if (res.ok) setData(await res.json())
    } finally {
      setLoading(false)
    }
  }, [])

  const { kpis, tendencia, porArea, porEdificio, porTipoEspacio } = data

  const kpiMetrics: KpiMetric[] = [
    { label: "Total", value: kpis.total, icon: ClipboardList, color: "text-primary" },
    { label: "Pendientes", value: kpis.pendientes, sub: "sin atender", icon: Clock, color: "text-amber-500" },
    { label: "En proceso", value: kpis.enProceso, icon: PlayCircle, color: "text-blue-500" },
    { label: "Atendidos", value: kpis.atendidos, icon: CheckCircle2, color: "text-emerald-500" },
    { label: "Nuevos (7d)", value: kpis.nuevosSemana, icon: TrendingUp, color: "text-violet-500" },
    {
      label: "Tiempo prom.",
      value: kpis.tiempoPromedioHoras != null ? `${kpis.tiempoPromedioHoras}h` : "—",
      sub: "resolución",
      icon: Timer,
      color: "text-rose-500",
    },
  ]

  const resolucionGlobal =
    kpis.total > 0 ? Math.round((kpis.atendidos / kpis.total) * 100) : 0

  return (
    <div className={cn("space-y-5 transition-opacity duration-300", loading && "opacity-60 pointer-events-none")}>

      {/* ── Header ── */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
            Solo administradores
          </p>
          <h1 className="font-display text-2xl font-bold tracking-tight flex items-center gap-2">
            Analíticas
            {loading && (
              <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
            )}
          </h1>
        </div>
        <div className="flex items-center gap-2 self-start sm:self-auto">
          {/* Preset pills */}
          <div className="flex gap-0.5 rounded-lg border border-border bg-muted/50 p-1">
            {(Object.keys(PRESET_LABELS) as Preset[]).map(p => (
              <button
                key={p}
                onClick={() => changePreset(p)}
                disabled={loading}
                className={cn(
                  "px-3 py-1 rounded-md text-xs font-semibold transition-all",
                  preset === p
                    ? "bg-background text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {PRESET_LABELS[p]}
              </button>
            ))}
          </div>
          <Button variant="outline" size="sm" className="gap-1.5 h-8 text-xs">
            <Download className="h-3.5 w-3.5" />
            Exportar
          </Button>
        </div>
      </div>

      {/* ── KPI Metric Strip ── */}
      <div className="rounded-xl border border-border bg-card overflow-hidden">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 divide-x divide-y sm:divide-y-0 divide-border">
          {kpiMetrics.map((m, i) => (
            <div key={i} className="flex flex-col gap-1 px-5 py-4">
              <div className="flex items-center gap-1.5">
                <m.icon className={cn("h-3.5 w-3.5 shrink-0", m.color)} />
                <span className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider">
                  {m.label}
                </span>
              </div>
              <p className={cn("font-display text-2xl font-bold leading-none", m.color)}>
                {m.value}
              </p>
              {m.sub && (
                <p className="text-[10px] text-muted-foreground">{m.sub}</p>
              )}
            </div>
          ))}
        </div>
        {/* Resolution progress bar */}
        <div className="border-t border-border px-5 py-2.5 flex items-center gap-3">
          <span className="text-[11px] text-muted-foreground whitespace-nowrap">
            Tasa de resolución global
          </span>
          <div className="flex-1 h-1.5 rounded-full bg-muted overflow-hidden">
            <div
              className="h-full rounded-full bg-emerald-500 transition-all duration-700"
              style={{ width: `${resolucionGlobal}%` }}
            />
          </div>
          <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 tabular-nums whitespace-nowrap">
            {resolucionGlobal}%
          </span>
        </div>
      </div>

      {/* ── Row 1: Trend (2/3) + Donut (1/3) ── */}
      <div className="grid gap-4 lg:grid-cols-3">

        {/* Trend area chart */}
        <div className="lg:col-span-2 rounded-xl border border-border bg-card overflow-hidden">
          <div className="flex items-center justify-between px-5 py-3.5 border-b border-border">
            <div>
              <h2 className="font-display font-semibold text-sm">Tendencia de reportes</h2>
              <p className="text-[11px] text-muted-foreground mt-0.5">
                Nuevos reportes por día en el período seleccionado
              </p>
            </div>
            <TrendingUp className="h-4 w-4 text-muted-foreground/40" />
          </div>
          <div className="px-4 pt-4 pb-2">
            {tendencia.length === 0 ? (
              <EmptyChart />
            ) : (
              <ResponsiveContainer width="100%" height={240}>
                <AreaChart
                  data={tendencia}
                  margin={{ top: 4, right: 8, left: -20, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="tealGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={HEX_COLORS[0]} stopOpacity={0.25} />
                      <stop offset="95%" stopColor={HEX_COLORS[0]} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
                  <XAxis
                    dataKey="fecha"
                    tick={{ fontSize: 10, fill: "var(--color-muted-foreground)" }}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(v: string) => v.slice(5)}
                  />
                  <YAxis
                    tick={{ fontSize: 10, fill: "var(--color-muted-foreground)" }}
                    tickLine={false}
                    axisLine={false}
                    allowDecimals={false}
                  />
                  <Tooltip content={<ChartTooltipStyle />} />
                  <Area
                    type="monotone"
                    dataKey="total"
                    name="Reportes"
                    stroke={HEX_COLORS[0]}
                    strokeWidth={2.5}
                    fill="url(#tealGrad)"
                    dot={false}
                    activeDot={{ r: 4, strokeWidth: 0 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Donut: by space type */}
        <div className="rounded-xl border border-border bg-card overflow-hidden">
          <div className="flex items-center justify-between px-5 py-3.5 border-b border-border">
            <div>
              <h2 className="font-display font-semibold text-sm">Por tipo de espacio</h2>
              <p className="text-[11px] text-muted-foreground mt-0.5">Distribución</p>
            </div>
            <LayoutGrid className="h-4 w-4 text-muted-foreground/40" />
          </div>
          <div className="p-4">
            {porTipoEspacio.length === 0 ? (
              <EmptyChart />
            ) : (
              <>
                <ResponsiveContainer width="100%" height={160}>
                  <PieChart>
                    <Pie
                      data={porTipoEspacio}
                      dataKey="total"
                      nameKey="tipo"
                      cx="50%"
                      cy="50%"
                      innerRadius={45}
                      outerRadius={70}
                      paddingAngle={2}
                    >
                      {porTipoEspacio.map((_, i) => (
                        <Cell
                          key={i}
                          fill={HEX_COLORS[i % HEX_COLORS.length]}
                          stroke="transparent"
                        />
                      ))}
                    </Pie>
                    <Tooltip content={<ChartTooltipStyle />} />
                  </PieChart>
                </ResponsiveContainer>
                {/* Custom legend */}
                <div className="space-y-1.5 mt-2">
                  {porTipoEspacio.map((item, i) => {
                    const total = porTipoEspacio.reduce((a, b) => a + b.total, 0)
                    const pct = total > 0 ? Math.round((item.total / total) * 100) : 0
                    return (
                      <div key={i} className="flex items-center gap-2 text-xs">
                        <span
                          className="w-2 h-2 rounded-full shrink-0"
                          style={{ backgroundColor: HEX_COLORS[i % HEX_COLORS.length] }}
                        />
                        <span className="text-muted-foreground truncate flex-1">{item.tipo}</span>
                        <span className="font-semibold tabular-nums text-foreground">{pct}%</span>
                      </div>
                    )
                  })}
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* ── Row 2: Area ranking ── */}
      <div className="rounded-xl border border-border bg-card overflow-hidden">
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-border">
          <div>
            <h2 className="font-display font-semibold text-sm">Desempeño por área responsable</h2>
            <p className="text-[11px] text-muted-foreground mt-0.5">
              Total de reportes y tasa de resolución por área
            </p>
          </div>
          <Building2 className="h-4 w-4 text-muted-foreground/40" />
        </div>

        {porArea.length === 0 ? (
          <div className="px-5 py-10"><EmptyChart /></div>
        ) : (
          <div className="divide-y divide-border">
            {porArea.map((row, i) => {
              const pct = row.total > 0 ? Math.round((row.atendidos / row.total) * 100) : 0
              const maxTotal = Math.max(...porArea.map(r => r.total))
              const barWidth = Math.round((row.total / maxTotal) * 100)
              return (
                <div key={i} className="grid grid-cols-[1fr_auto] gap-4 items-center px-5 py-3.5 hover:bg-muted/30 transition-colors">
                  <div className="min-w-0 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-medium truncate">{row.area}</span>
                      <span className="text-xs text-muted-foreground tabular-nums shrink-0">
                        {row.total} reportes
                      </span>
                    </div>
                    {/* Volume bar */}
                    <div className="h-1.5 w-full rounded-full bg-muted overflow-hidden">
                      <div
                        className="h-full rounded-full bg-primary/50 transition-all duration-500"
                        style={{ width: `${barWidth}%` }}
                      />
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-0.5 shrink-0">
                    <span
                      className={cn(
                        "font-display text-lg font-bold tabular-nums leading-none",
                        pct >= 80
                          ? "text-emerald-600 dark:text-emerald-400"
                          : pct >= 50
                          ? "text-amber-600 dark:text-amber-400"
                          : "text-destructive"
                      )}
                    >
                      {pct}%
                    </span>
                    <span className="text-[10px] text-muted-foreground">resolución</span>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* ── Row 3: Top buildings ── */}
      <div className="rounded-xl border border-border bg-card overflow-hidden">
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-border">
          <div>
            <h2 className="font-display font-semibold text-sm">Reportes por edificio</h2>
            <p className="text-[11px] text-muted-foreground mt-0.5">Top 10 edificios con más incidencias</p>
          </div>
          <Building2 className="h-4 w-4 text-muted-foreground/40" />
        </div>
        <div className="px-4 pt-4 pb-2">
          {porEdificio.length === 0 ? (
            <EmptyChart />
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart
                data={porEdificio}
                layout="vertical"
                margin={{ top: 0, right: 16, left: 4, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="var(--color-border)"
                  horizontal={false}
                />
                <XAxis
                  type="number"
                  tick={{ fontSize: 10, fill: "var(--color-muted-foreground)" }}
                  tickLine={false}
                  axisLine={false}
                  allowDecimals={false}
                />
                <YAxis
                  type="category"
                  dataKey="edificio"
                  tick={{ fontSize: 10, fill: "var(--color-muted-foreground)" }}
                  tickLine={false}
                  axisLine={false}
                  width={120}
                  tickFormatter={(v: string) =>
                    v.length > 18 ? `${v.slice(0, 17)}…` : v
                  }
                />
                <Tooltip content={<ChartTooltipStyle />} />
                <Bar
                  dataKey="total"
                  name="Reportes"
                  fill={HEX_COLORS[0]}
                  radius={[0, 4, 4, 0]}
                  maxBarSize={18}
                />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* ── Efficiency table ── */}
      {porArea.length > 0 && (
        <div className="rounded-xl border border-border bg-card overflow-hidden">
          <div className="px-5 py-3.5 border-b border-border">
            <h2 className="font-display font-semibold text-sm">Tabla de eficiencia</h2>
            <p className="text-[11px] text-muted-foreground mt-0.5">
              Detalle de cumplimiento y tiempos por área
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border bg-muted/30">
                  <th className="text-left px-5 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Área
                  </th>
                  <th className="text-right px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Total
                  </th>
                  <th className="text-right px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Atendidos
                  </th>
                  <th className="px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground min-w-[140px]">
                    Cumplimiento
                  </th>
                  <th className="text-right px-5 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Tiempo prom.
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {porArea.map(row => {
                  const pct =
                    row.total > 0
                      ? Math.round((row.atendidos / row.total) * 100)
                      : 0
                  const barColor =
                    pct >= 80
                      ? "bg-emerald-500"
                      : pct >= 50
                      ? "bg-amber-500"
                      : "bg-destructive"
                  return (
                    <tr
                      key={row.area}
                      className="hover:bg-muted/20 transition-colors"
                    >
                      <td className="px-5 py-3 text-sm font-medium">{row.area}</td>
                      <td className="px-4 py-3 text-sm text-right tabular-nums text-muted-foreground">
                        {row.total}
                      </td>
                      <td className="px-4 py-3 text-sm text-right tabular-nums text-emerald-600 dark:text-emerald-400 font-medium">
                        {row.atendidos}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <div className="flex-1 h-1.5 rounded-full bg-muted overflow-hidden">
                            <div
                              className={cn("h-full rounded-full transition-all duration-500", barColor)}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <span
                            className={cn(
                              "text-xs font-bold tabular-nums w-9 text-right",
                              pct >= 80
                                ? "text-emerald-600 dark:text-emerald-400"
                                : pct >= 50
                                ? "text-amber-600 dark:text-amber-400"
                                : "text-destructive"
                            )}
                          >
                            {pct}%
                          </span>
                        </div>
                      </td>
                      <td className="px-5 py-3 text-sm text-right tabular-nums text-muted-foreground">
                        {row.tiempoPromedioHoras != null
                          ? `${row.tiempoPromedioHoras}h`
                          : "—"}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}

function EmptyChart() {
  return (
    <div className="flex items-center justify-center py-10 text-sm text-muted-foreground">
      Sin datos en este período
    </div>
  )
}
