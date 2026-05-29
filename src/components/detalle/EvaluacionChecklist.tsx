import {
  Trash2,
  Monitor,
  PenLine,
  Package,
  Droplets,
  ShowerHead,
  ScrollText,
  SoapDispenserDroplet,
  KeyRound,
  Flower2,
  Armchair,
  Lightbulb,
  Accessibility,
  Layers,
  AlertCircle,
  LucideIcon,
} from "lucide-react"
import { cn } from "@/lib/utils"

type ConditionLevel = 0 | 1 | 2 | 3

interface CriterioConfig {
  key: string
  label: string
  icon: LucideIcon
  type: "condition" | "count"
  countLabel?: string
}

const SALONES_CRITERIA: CriterioConfig[] = [
  { key: "limpieza",    label: "Limpieza",        icon: Droplets,  type: "condition" },
  { key: "mobiliario",  label: "Mobiliario",       icon: Armchair,  type: "condition" },
  { key: "pantalla",    label: "Pantalla",         icon: Monitor,   type: "condition" },
  { key: "pizarron",    label: "Pizarrón",         icon: PenLine,   type: "condition" },
  { key: "bote_basura", label: "Bote de basura",   icon: Trash2,    type: "condition" },
  { key: "nivel_uso_bote", label: "Nivel uso bote", icon: Package,  type: "count", countLabel: "/ 5" },
]

const SANITARIOS_CRITERIA: CriterioConfig[] = [
  { key: "limpieza_general",    label: "Limpieza General",       icon: Droplets,            type: "condition" },
  { key: "estado_sanitarios",   label: "Estado de Sanitarios",   icon: ShowerHead,          type: "condition" },
  { key: "papel_higienico",     label: "Papel Higiénico",        icon: ScrollText,          type: "condition" },
  { key: "jabon",               label: "Jabón",                  icon: SoapDispenserDroplet, type: "condition" },
  { key: "toallas_papel",       label: "Toallas de Papel",       icon: Layers,              type: "condition" },
  { key: "botes_basura",        label: "Botes de Basura",        icon: Trash2,              type: "condition" },
  { key: "funcionamiento_llaves", label: "Llaves en mal estado", icon: KeyRound,            type: "count", countLabel: "llaves" },
]

const AREAS_COMUNES_CRITERIA: CriterioConfig[] = [
  { key: "limpieza_general",      label: "Limpieza General",      icon: Droplets,     type: "condition" },
  { key: "estado_jardineria",     label: "Estado de Jardinería",  icon: Flower2,      type: "condition" },
  { key: "mobiliario_exterior",   label: "Mobiliario Exterior",   icon: Armchair,     type: "condition" },
  { key: "botes_basura",          label: "Botes de Basura",       icon: Trash2,       type: "condition" },
  { key: "iluminacion",           label: "Iluminación",           icon: Lightbulb,    type: "condition" },
  { key: "accesibilidad",         label: "Accesibilidad",         icon: Accessibility, type: "condition" },
]

const CRITERIA_MAP: Record<string, CriterioConfig[]> = {
  SALONES: SALONES_CRITERIA,
  SANITARIOS: SANITARIOS_CRITERIA,
  AREAS_COMUNES: AREAS_COMUNES_CRITERIA,
}

const CONDITION_CONFIG: Record<ConditionLevel, { label: string; classes: string } | undefined> = {
  0: undefined,
  1: { label: "Bien",    classes: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-400" },
  2: { label: "Regular", classes: "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-400" },
  3: { label: "Mal",     classes: "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-400" },
}

interface EvaluacionChecklistProps {
  evaluacion: Record<string, number> | null
  categoria: string | null | undefined
}

export function EvaluacionChecklist({
  evaluacion,
  categoria,
}: EvaluacionChecklistProps) {
  if (!evaluacion || !categoria) {
    return (
      <div className="flex items-center gap-2 py-4 text-muted-foreground">
        <AlertCircle className="h-4 w-4" />
        <span className="text-sm">Sin evaluación registrada</span>
      </div>
    )
  }

  const criteria = CRITERIA_MAP[categoria]
  if (!criteria) {
    return (
      <div className="flex items-center gap-2 py-4 text-muted-foreground">
        <AlertCircle className="h-4 w-4" />
        <span className="text-sm">Categoría de evaluación no reconocida</span>
      </div>
    )
  }

  return (
    <div className="divide-y divide-border">
      {criteria.map(({ key, label, icon: Icon, type, countLabel }) => {
        const raw = evaluacion[key]

        if (type === "count") {
          const count = typeof raw === "number" ? raw : 0
          return (
            <div key={key} className="flex items-center justify-between py-2.5">
              <div className="flex items-center gap-2">
                <Icon className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">{label}</span>
              </div>
              <span className="font-display font-bold text-sm tabular-nums">
                {count}{" "}
                {countLabel && (
                  <span className="font-normal text-muted-foreground text-xs">{countLabel}</span>
                )}
              </span>
            </div>
          )
        }

        const level = (([0, 1, 2, 3].includes(raw) ? raw : 0) as ConditionLevel)
        const config = CONDITION_CONFIG[level]

        return (
          <div key={key} className="flex items-center justify-between py-2.5">
            <div className="flex items-center gap-2">
              <Icon className={cn("h-4 w-4", config ? "text-muted-foreground" : "text-muted-foreground/40")} />
              <span className={cn("text-sm", !config && "text-muted-foreground/60")}>
                {label}
              </span>
            </div>
            {config ? (
              <span className={cn("text-xs font-semibold px-2 py-0.5 rounded-full", config.classes)}>
                {config.label}
              </span>
            ) : (
              <span className="text-xs text-muted-foreground/50 italic">Sin evaluar</span>
            )}
          </div>
        )
      })}
    </div>
  )
}
