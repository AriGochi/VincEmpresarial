"use client"

import { useState, useEffect } from "react"
import {
  MapPin,
  ChevronRight,
  Check,
  BookOpen,
  FlaskConical,
  Wrench,
  Droplets,
  Briefcase,
  Trees,
  Building2,
} from "lucide-react"
import { FormSectionHeader } from "../FormSectionHeader"
import { cn } from "@/lib/utils"
import type { UseFormReturn } from "react-hook-form"
import type {
  CategoriaEvaluacion,
  ReporteFormValues,
} from "@/lib/validations/reporte.schema"

interface TipoItem {
  id: number
  nombre: string
  categoriaEvaluacion: CategoriaEvaluacion
}

interface GrupoItem {
  id: number
  nombre: string
}

interface EspacioItem {
  id: number
  espacio: string
  piso: string | null
}

type Step = "tipo" | "grupo" | "espacio"

interface LocationPickerProps {
  form: UseFormReturn<ReporteFormValues>
  onCategoriaChange: (cat: CategoriaEvaluacion | null) => void
}

const tipoIconMap: Record<string, React.ElementType> = {
  Aula: BookOpen,
  Laboratorio: FlaskConical,
  Taller: Wrench,
  "Servicio Sanitario": Droplets,
  "Área Administrativa": Briefcase,
  "Área Común": Trees,
}

const tipoColorMap: Record<string, { bg: string; icon: string; border: string }> = {
  Aula: {
    bg: "bg-blue-50 dark:bg-blue-950/30",
    icon: "text-blue-600 dark:text-blue-400",
    border: "border-blue-200 dark:border-blue-800",
  },
  Laboratorio: {
    bg: "bg-violet-50 dark:bg-violet-950/30",
    icon: "text-violet-600 dark:text-violet-400",
    border: "border-violet-200 dark:border-violet-800",
  },
  Taller: {
    bg: "bg-orange-50 dark:bg-orange-950/30",
    icon: "text-orange-600 dark:text-orange-400",
    border: "border-orange-200 dark:border-orange-800",
  },
  "Servicio Sanitario": {
    bg: "bg-teal-50 dark:bg-teal-950/30",
    icon: "text-teal-600 dark:text-teal-400",
    border: "border-teal-200 dark:border-teal-800",
  },
  "Área Administrativa": {
    bg: "bg-slate-50 dark:bg-slate-900/50",
    icon: "text-slate-600 dark:text-slate-400",
    border: "border-slate-200 dark:border-slate-700",
  },
  "Área Común": {
    bg: "bg-emerald-50 dark:bg-emerald-950/30",
    icon: "text-emerald-600 dark:text-emerald-400",
    border: "border-emerald-200 dark:border-emerald-800",
  },
}

const fallbackColor = {
  bg: "bg-muted",
  icon: "text-muted-foreground",
  border: "border-border",
}

export function LocationPicker({
  form,
  onCategoriaChange,
}: LocationPickerProps) {
  const [step, setStep] = useState<Step>("tipo")
  const [tipos, setTipos] = useState<TipoItem[]>([])
  const [grupos, setGrupos] = useState<GrupoItem[]>([])
  const [espacios, setEspacios] = useState<EspacioItem[]>([])
  const [selectedTipo, setSelectedTipo] = useState<TipoItem | null>(null)
  const [selectedGrupo, setSelectedGrupo] = useState<GrupoItem | null>(null)
  const [selectedEspacio, setSelectedEspacio] = useState<EspacioItem | null>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    fetch("/api/tipos-espacio")
      .then(r => r.json())
      .then(setTipos)
      .catch(() => setLoading(false))
  }, [])

  function selectTipo(tipo: TipoItem) {
    setSelectedTipo(tipo)
    setSelectedGrupo(null)
    setSelectedEspacio(null)
    setEspacios([])
    form.setValue("idEspacio", 0)
    form.setValue("tipoUbicacion", "")
    onCategoriaChange(tipo.categoriaEvaluacion)
    setLoading(true)
    fetch(`/api/grupos?idTipoEspacio=${tipo.id}`)
      .then(r => r.json())
      .then(data => { setGrupos(data); setLoading(false) })
      .catch(() => setLoading(false))
    setStep("grupo")
  }

  function selectGrupo(grupo: GrupoItem) {
    setSelectedGrupo(grupo)
    setSelectedEspacio(null)
    form.setValue("idEspacio", 0)
    setLoading(true)
    fetch(`/api/espacios?idGrupo=${grupo.id}&idTipoEspacio=${selectedTipo!.id}`)
      .then(r => r.json())
      .then(data => { setEspacios(data); setLoading(false) })
      .catch(() => setLoading(false))
    setStep("espacio")
  }

  function selectEspacio(espacio: EspacioItem) {
    setSelectedEspacio(espacio)
    form.setValue("idEspacio", espacio.id, { shouldValidate: true })
    form.setValue("tipoUbicacion", selectedTipo!.nombre, { shouldValidate: true })
  }

  function jumpTo(target: Step) {
    if (target === "tipo") {
      setStep("tipo")
      setSelectedTipo(null)
      setSelectedGrupo(null)
      setSelectedEspacio(null)
      setGrupos([])
      setEspacios([])
      form.setValue("idEspacio", 0)
      form.setValue("tipoUbicacion", "")
      onCategoriaChange(null)
    } else if (target === "grupo" && selectedTipo) {
      setStep("grupo")
      setSelectedGrupo(null)
      setSelectedEspacio(null)
      setEspacios([])
      form.setValue("idEspacio", 0)
    }
  }

  const stepIndex: Record<Step, number> = { tipo: 0, grupo: 1, espacio: 2 }

  return (
    <div className="space-y-4">
      <FormSectionHeader
        icon={MapPin}
        title="Ubicación"
        description="Selecciona tipo, edificio y espacio a inspeccionar"
      />

      {/* Breadcrumb steps */}
      <div className="flex items-center gap-1 text-xs">
        {(["tipo", "grupo", "espacio"] as Step[]).map((s, i) => {
          const labels: Record<Step, string> = {
            tipo: selectedTipo?.nombre ?? "Tipo",
            grupo: selectedGrupo?.nombre ?? "Edificio",
            espacio: selectedEspacio?.espacio ?? "Espacio",
          }
          const isCurrent = s === step
          const isDone = stepIndex[s] < stepIndex[step]

          return (
            <div key={s} className="flex items-center gap-1">
              {i > 0 && <ChevronRight className="h-3 w-3 text-muted-foreground/50" />}
              <button
                type="button"
                onClick={() => (isDone ? jumpTo(s) : undefined)}
                disabled={!isDone && !isCurrent}
                className={cn(
                  "px-2 py-1 rounded-md font-medium transition-colors",
                  isCurrent && "bg-primary/10 text-primary",
                  isDone && "text-primary/70 hover:text-primary hover:bg-primary/5 cursor-pointer",
                  !isCurrent && !isDone && "text-muted-foreground/40 cursor-default"
                )}
              >
                {labels[s]}
              </button>
            </div>
          )
        })}
      </div>

      {/* Step content */}
      <div className="rounded-xl border border-border overflow-hidden">
        {loading && (
          <div className="flex items-center justify-center py-10 text-sm text-muted-foreground">
            <span className="animate-pulse">Cargando...</span>
          </div>
        )}

        {/* TIPO — grid de tarjetas */}
        {!loading && step === "tipo" && (
          <div className="p-3 grid grid-cols-2 sm:grid-cols-3 gap-2">
            {tipos.map(t => {
              const Icon = tipoIconMap[t.nombre] ?? Building2
              const color = tipoColorMap[t.nombre] ?? fallbackColor
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => selectTipo(t)}
                  className={cn(
                    "flex flex-col items-center gap-2 p-4 rounded-lg border text-center transition-all duration-150 hover:scale-[1.02] hover:shadow-sm",
                    color.bg,
                    color.border
                  )}
                >
                  <div
                    className={cn(
                      "flex items-center justify-center w-10 h-10 rounded-xl",
                      color.bg
                    )}
                  >
                    <Icon className={cn("h-5 w-5", color.icon)} />
                  </div>
                  <span className="text-xs font-semibold text-foreground leading-tight">
                    {t.nombre}
                  </span>
                </button>
              )
            })}
            {tipos.length === 0 && (
              <div className="col-span-3 py-8 text-center text-sm text-muted-foreground">
                No hay tipos disponibles.
              </div>
            )}
          </div>
        )}

        {/* GRUPO — lista mejorada */}
        {!loading && step === "grupo" && (
          <div>
            {grupos.map((g, i) => (
              <button
                key={g.id}
                type="button"
                onClick={() => selectGrupo(g)}
                className={cn(
                  "w-full flex items-center justify-between px-4 py-3 text-sm hover:bg-accent transition-colors text-left group",
                  i < grupos.length - 1 && "border-b border-border"
                )}
              >
                <div className="flex items-center gap-3">
                  <div className="w-1.5 h-1.5 rounded-full bg-muted-foreground/30 group-hover:bg-primary transition-colors" />
                  <span className="font-medium">{g.nombre}</span>
                </div>
                <ChevronRight className="h-4 w-4 text-muted-foreground/40 group-hover:text-primary group-hover:translate-x-0.5 transition-all" />
              </button>
            ))}
            {grupos.length === 0 && (
              <p className="p-6 text-sm text-muted-foreground text-center">
                No hay edificios para este tipo.
              </p>
            )}
          </div>
        )}

        {/* ESPACIO — lista con check */}
        {!loading && step === "espacio" && (
          <div>
            {espacios.map((e, i) => {
              const isSelected = selectedEspacio?.id === e.id
              return (
                <button
                  key={e.id}
                  type="button"
                  onClick={() => selectEspacio(e)}
                  className={cn(
                    "w-full flex items-center justify-between px-4 py-3 text-sm transition-colors text-left group",
                    i < espacios.length - 1 && "border-b border-border",
                    isSelected
                      ? "bg-primary/8 hover:bg-primary/10"
                      : "hover:bg-accent"
                  )}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={cn(
                        "w-1.5 h-1.5 rounded-full transition-colors",
                        isSelected
                          ? "bg-primary"
                          : "bg-muted-foreground/30 group-hover:bg-primary/50"
                      )}
                    />
                    <div className="flex flex-col gap-0.5">
                      <span
                        className={cn(
                          "font-medium",
                          isSelected && "text-primary"
                        )}
                      >
                        {e.espacio}
                      </span>
                      {e.piso && (
                        <span className="text-xs text-muted-foreground">
                          {e.piso}
                        </span>
                      )}
                    </div>
                  </div>
                  {isSelected && (
                    <Check className="h-4 w-4 text-primary shrink-0" />
                  )}
                </button>
              )
            })}
            {espacios.length === 0 && (
              <p className="p-6 text-sm text-muted-foreground text-center">
                No hay espacios en este edificio.
              </p>
            )}
          </div>
        )}
      </div>

      {/* Selection summary */}
      {selectedEspacio && selectedTipo && selectedGrupo && (
        <div className="flex items-center gap-3 rounded-lg border border-primary/25 bg-primary/5 px-4 py-3">
          <div className="flex items-center justify-center w-7 h-7 rounded-md bg-primary/15 shrink-0">
            <Check className="h-4 w-4 text-primary" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-primary truncate">
              {selectedEspacio.espacio}
            </p>
            <p className="text-xs text-muted-foreground truncate">
              {selectedTipo.nombre} · {selectedGrupo.nombre}
              {selectedEspacio.piso ? ` · ${selectedEspacio.piso}` : ""}
            </p>
          </div>
        </div>
      )}

      {form.formState.errors.idEspacio && (
        <p className="text-xs text-destructive">
          {form.formState.errors.idEspacio.message}
        </p>
      )}
    </div>
  )
}
