import { z } from "zod"

export type CategoriaEvaluacion = "SALONES" | "SANITARIOS" | "AREAS_COMUNES"

// ─── Criterios por categoría (fuente: datos_anonimizados_espacios.pdf) ────────

// ConditionLevel: 0=sin evaluar, 1=Bien, 2=Regular, 3=Mal
const conditionLevel = z.number().int().min(0).max(3)

export const evaluacionSalonesSchema = z.object({
  limpieza:       conditionLevel,
  mobiliario:     conditionLevel,
  pantalla:       conditionLevel,
  pizarron:       conditionLevel,
  bote_basura:    conditionLevel,
  nivel_uso_bote: z.number().min(1).max(5),
})

export const evaluacionSanitariosSchema = z.object({
  limpieza_general:      conditionLevel,
  estado_sanitarios:     conditionLevel,
  papel_higienico:       conditionLevel,
  jabon:                 conditionLevel,
  toallas_papel:         conditionLevel,
  botes_basura:          conditionLevel,
  funcionamiento_llaves: z.number().int().min(0),
})

export const evaluacionAreasSchema = z.object({
  limpieza_general:    conditionLevel,
  estado_jardineria:   conditionLevel,
  mobiliario_exterior: conditionLevel,
  botes_basura:        conditionLevel,
  iluminacion:         conditionLevel,
  accesibilidad:       conditionLevel,
})

export type EvaluacionSalones = z.infer<typeof evaluacionSalonesSchema>
export type EvaluacionSanitarios = z.infer<typeof evaluacionSanitariosSchema>
export type EvaluacionAreas = z.infer<typeof evaluacionAreasSchema>
export type Evaluacion =
  | EvaluacionSalones
  | EvaluacionSanitarios
  | EvaluacionAreas

// ─── Form schema principal ────────────────────────────────────────────────────

export const reporteFormSchema = z.object({
  nombreSolicitante: z
    .string()
    .min(2, "El nombre debe tener al menos 2 caracteres")
    .max(50, "Máximo 50 caracteres"),
  fechaInspeccion: z.string().min(1, "La fecha es requerida"),
  tipoUbicacion: z.string().min(1, "El tipo de ubicación es requerido"),
  idEspacio: z.number().positive("El espacio es requerido"),
  descripcion: z.string().max(500, "Máximo 500 caracteres").optional(),
  evaluacion: z.record(z.string(), z.union([z.boolean(), z.number()])),
})

export type ReporteFormValues = z.infer<typeof reporteFormSchema>
