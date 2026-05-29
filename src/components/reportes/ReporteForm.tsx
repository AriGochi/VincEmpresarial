"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Loader2, Send, Save } from "lucide-react"
import { Form } from "@/components/ui/form"
import { Button } from "@/components/ui/button"
import {
  reporteFormSchema,
  type CategoriaEvaluacion,
  type ReporteFormValues,
} from "@/lib/validations/reporte.schema"
import { useReporteFormStore } from "@/store/useReporteFormStore"
import { DraftBanner } from "./DraftBanner"
import { InfoGeneralSection } from "./sections/InfoGeneralSection"
import { LocationPicker } from "./sections/LocationPicker"
import { EvaluacionSection } from "./sections/EvaluacionSection"
import { ComentariosSection } from "./sections/ComentariosSection"
import { useIdentidad } from "@/components/layout/IdentidadGuard"
import { cn } from "@/lib/utils"

interface StepCardProps {
  number: number
  title: string
  subtitle?: string
  children: React.ReactNode
}

function StepCard({ number, title, subtitle, children }: StepCardProps) {
  return (
    <div className="rounded-xl border border-border bg-card overflow-hidden">
      <div className="flex items-center gap-3 px-5 py-3.5 border-b border-border bg-muted/20">
        <div className="flex items-center justify-center w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs font-bold font-display shrink-0">
          {number}
        </div>
        <div>
          <h3 className="text-sm font-semibold font-display leading-tight">{title}</h3>
          {subtitle && (
            <p className="text-[11px] text-muted-foreground mt-0.5">{subtitle}</p>
          )}
        </div>
      </div>
      <div className="p-5">{children}</div>
    </div>
  )
}

export function ReporteForm() {
  const router = useRouter()
  const { hasDraft, draft, saveDraft, clearDraft } = useReporteFormStore()
  const [submitting, setSubmitting] = useState(false)
  const [categoriaEvaluacion, setCategoriaEvaluacion] =
    useState<CategoriaEvaluacion | null>(null)
  const identidad = useIdentidad()

  const form = useForm<ReporteFormValues>({
    resolver: zodResolver(reporteFormSchema),
    defaultValues: {
      nombreSolicitante: identidad ?? "",
      fechaInspeccion: new Date().toISOString().split("T")[0],
      tipoUbicacion: "",
      idEspacio: 0,
      descripcion: "",
      evaluacion: {},
    },
  })

  function restoreDraft() {
    if (!draft) return
    setCategoriaEvaluacion(draft.categoriaEvaluacion)
    form.reset({
      nombreSolicitante: draft.nombreSolicitante,
      fechaInspeccion:
        draft.fechaInspeccion || new Date().toISOString().split("T")[0],
      tipoUbicacion: draft.tipoUbicacion,
      idEspacio: draft.idEspacio ?? 0,
      descripcion: draft.descripcion,
      evaluacion: draft.evaluacion,
    })
  }

  function handleCategoriaChange(cat: CategoriaEvaluacion | null) {
    setCategoriaEvaluacion(cat)
    form.setValue("evaluacion", {})
  }

  function handleSaveDraft() {
    const values = form.getValues()
    saveDraft({
      nombreSolicitante: values.nombreSolicitante,
      fechaInspeccion: values.fechaInspeccion,
      tipoUbicacion: values.tipoUbicacion,
      idEspacio: values.idEspacio,
      descripcion: values.descripcion ?? "",
      categoriaEvaluacion,
      evaluacion: values.evaluacion,
    })
  }

  async function onSubmit(values: ReporteFormValues) {
    setSubmitting(true)
    const res = await fetch("/api/reportes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...values, isDraft: false }),
    })

    if (res.ok) {
      clearDraft()
      const reporte = await res.json()
      router.push(`/reportes/${reporte.id}`)
    } else {
      setSubmitting(false)
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        {hasDraft && <DraftBanner onRestore={restoreDraft} />}

        <StepCard
          number={1}
          title="Información General"
          subtitle="Solicitante y fecha de inspección"
        >
          <InfoGeneralSection form={form} />
        </StepCard>

        <StepCard
          number={2}
          title="Ubicación"
          subtitle="Tipo de espacio, edificio y área específica"
        >
          <LocationPicker
            form={form}
            onCategoriaChange={handleCategoriaChange}
          />
        </StepCard>

        <StepCard
          number={3}
          title="Estado del Inmueble"
          subtitle="Evalúa las condiciones del espacio inspeccionado"
        >
          <EvaluacionSection form={form} categoria={categoriaEvaluacion} />
        </StepCard>

        <StepCard
          number={4}
          title="Observaciones"
          subtitle="Notas adicionales sobre el estado del espacio"
        >
          <ComentariosSection form={form} />
        </StepCard>

        {/* Sticky action bar */}
        <div className="sticky bottom-4 z-10">
          <div className="flex justify-end gap-3 rounded-xl border border-border bg-background/90 backdrop-blur-sm px-4 py-3 shadow-lg">
            <Button
              type="button"
              variant="outline"
              onClick={handleSaveDraft}
              className="gap-2"
            >
              <Save className="h-4 w-4" />
              Guardar borrador
            </Button>
            <Button
              type="submit"
              disabled={submitting}
              className={cn("gap-2", submitting && "opacity-80")}
            >
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
              Enviar reporte
            </Button>
          </div>
        </div>
      </form>
    </Form>
  )
}
