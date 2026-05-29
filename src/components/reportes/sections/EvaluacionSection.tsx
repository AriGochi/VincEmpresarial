"use client"

import {
  Building2,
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
  ClipboardCheck,
} from "lucide-react"
import { FormSectionHeader } from "../FormSectionHeader"
import { ConditionCard, type ConditionLevel } from "../ConditionCard"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import type { UseFormReturn } from "react-hook-form"
import type {
  CategoriaEvaluacion,
  ReporteFormValues,
} from "@/lib/validations/reporte.schema"

interface EvaluacionSectionProps {
  form: UseFormReturn<ReporteFormValues>
  categoria: CategoriaEvaluacion | null
}

export function EvaluacionSection({ form, categoria }: EvaluacionSectionProps) {
  const ev = (form.watch("evaluacion") ?? {}) as Record<string, number>

  const set = (key: string, val: number) =>
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    form.setValue(`evaluacion.${key}` as any, val, { shouldValidate: true })

  const getLevel = (key: string): ConditionLevel =>
    ([0, 1, 2, 3].includes(ev[key]) ? ev[key] : 0) as ConditionLevel

  if (!categoria) {
    return (
      <div className="space-y-4">
        <FormSectionHeader
          icon={ClipboardCheck}
          title="Estado del Inmueble"
          description="Selecciona el tipo de ubicación para ver los criterios"
        />
        <div className="flex items-center justify-center rounded-xl border border-dashed border-border py-10 text-sm text-muted-foreground">
          <div className="text-center space-y-1">
            <Building2 className="h-8 w-8 mx-auto text-muted-foreground/40 mb-2" />
            <p className="font-medium">Sin tipo de ubicación</p>
            <p className="text-xs">
              Los criterios aparecerán al seleccionar la ubicación
            </p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <FormSectionHeader
        icon={ClipboardCheck}
        title="Estado del Inmueble"
        description="Evalúa cada criterio: Bien, Regular o Mal"
      />

      {categoria === "SALONES" && (
        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <ConditionCard
              id="limpieza"
              label="Limpieza"
              icon={Droplets}
              value={getLevel("limpieza")}
              onChange={v => set("limpieza", v)}
            />
            <ConditionCard
              id="mobiliario"
              label="Mobiliario"
              icon={Armchair}
              value={getLevel("mobiliario")}
              onChange={v => set("mobiliario", v)}
            />
            <ConditionCard
              id="pantalla"
              label="Pantalla"
              icon={Monitor}
              value={getLevel("pantalla")}
              onChange={v => set("pantalla", v)}
            />
            <ConditionCard
              id="pizarron"
              label="Pizarrón"
              icon={PenLine}
              value={getLevel("pizarron")}
              onChange={v => set("pizarron", v)}
            />
            <ConditionCard
              id="bote_basura"
              label="Bote de basura"
              icon={Trash2}
              value={getLevel("bote_basura")}
              onChange={v => set("bote_basura", v)}
            />
          </div>

          <div className="rounded-lg border border-border p-4 space-y-2 bg-muted/30">
            <Label className="flex items-center gap-2 text-sm font-medium">
              <Package className="h-4 w-4 text-muted-foreground" />
              Nivel de uso del bote de basura
            </Label>
            <div className="flex items-center gap-3">
              <Input
                id="nivel_uso_bote"
                type="number"
                min={1}
                max={5}
                className="w-20"
                value={(ev.nivel_uso_bote as number) ?? 1}
                onChange={e =>
                  set("nivel_uso_bote", parseInt(e.target.value) || 1)
                }
              />
              <span className="text-xs text-muted-foreground">
                1 = casi vacío · 5 = completamente lleno
              </span>
            </div>
          </div>
        </div>
      )}

      {categoria === "SANITARIOS" && (
        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <ConditionCard
              id="limpieza_general"
              label="Limpieza General"
              icon={Droplets}
              value={getLevel("limpieza_general")}
              onChange={v => set("limpieza_general", v)}
            />
            <ConditionCard
              id="estado_sanitarios"
              label="Estado de Sanitarios"
              icon={ShowerHead}
              value={getLevel("estado_sanitarios")}
              onChange={v => set("estado_sanitarios", v)}
            />
            <ConditionCard
              id="papel_higienico"
              label="Papel Higiénico"
              icon={ScrollText}
              value={getLevel("papel_higienico")}
              onChange={v => set("papel_higienico", v)}
            />
            <ConditionCard
              id="jabon"
              label="Jabón"
              icon={SoapDispenserDroplet}
              value={getLevel("jabon")}
              onChange={v => set("jabon", v)}
            />
            <ConditionCard
              id="toallas_papel"
              label="Toallas de Papel"
              icon={Layers}
              value={getLevel("toallas_papel")}
              onChange={v => set("toallas_papel", v)}
            />
            <ConditionCard
              id="botes_basura"
              label="Botes de Basura"
              icon={Trash2}
              value={getLevel("botes_basura")}
              onChange={v => set("botes_basura", v)}
            />
          </div>

          <div className="rounded-lg border border-border p-4 space-y-2 bg-muted/30">
            <Label
              htmlFor="funcionamiento_llaves"
              className="flex items-center gap-2 text-sm font-medium"
            >
              <KeyRound className="h-4 w-4 text-muted-foreground" />
              Número de llaves en mal estado
            </Label>
            <Input
              id="funcionamiento_llaves"
              type="number"
              min={0}
              className="w-20"
              value={(ev.funcionamiento_llaves as number) ?? 0}
              onChange={e =>
                set("funcionamiento_llaves", parseInt(e.target.value) || 0)
              }
            />
          </div>
        </div>
      )}

      {categoria === "AREAS_COMUNES" && (
        <div className="grid gap-3 sm:grid-cols-2">
          <ConditionCard
            id="limpieza_general"
            label="Limpieza General"
            icon={Droplets}
            value={getLevel("limpieza_general")}
            onChange={v => set("limpieza_general", v)}
          />
          <ConditionCard
            id="estado_jardineria"
            label="Estado de Jardinería"
            icon={Flower2}
            value={getLevel("estado_jardineria")}
            onChange={v => set("estado_jardineria", v)}
          />
          <ConditionCard
            id="mobiliario_exterior"
            label="Mobiliario Exterior"
            icon={Armchair}
            value={getLevel("mobiliario_exterior")}
            onChange={v => set("mobiliario_exterior", v)}
          />
          <ConditionCard
            id="botes_basura"
            label="Botes de Basura"
            icon={Trash2}
            value={getLevel("botes_basura")}
            onChange={v => set("botes_basura", v)}
          />
          <ConditionCard
            id="iluminacion"
            label="Iluminación"
            icon={Lightbulb}
            value={getLevel("iluminacion")}
            onChange={v => set("iluminacion", v)}
          />
          <ConditionCard
            id="accesibilidad"
            label="Accesibilidad"
            icon={Accessibility}
            value={getLevel("accesibilidad")}
            onChange={v => set("accesibilidad", v)}
          />
        </div>
      )}
    </div>
  )
}
