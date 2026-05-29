"use client"

import { useState, useEffect, useCallback } from "react"
import {
  ChevronRight,
  Plus,
  Pencil,
  Eye,
  EyeOff,
  BookOpen,
  FlaskConical,
  Wrench,
  Droplets,
  Briefcase,
  Trees,
  Building2,
  DoorOpen,
  Loader2,
} from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

// ─── Types ────────────────────────────────────────────────────────────────────

type CategoriaEvaluacion = "SALONES" | "SANITARIOS" | "AREAS_COMUNES"
type Step = "tipo" | "grupo" | "espacio"
type AnyItem = TipoItem | GrupoItem | EspacioItem

interface TipoItem  { id: number; nombre: string; categoriaEvaluacion: CategoriaEvaluacion; activo: boolean }
interface GrupoItem { id: number; nombre: string; activo: boolean }
interface EspacioItem { id: number; espacio: string; piso: string | null; activo: boolean }

// ─── Visual maps ──────────────────────────────────────────────────────────────

const TIPO_ICON: Record<string, React.ElementType> = {
  "Aula":                  BookOpen,
  "Laboratorio":           FlaskConical,
  "Taller":                Wrench,
  "Servicio Sanitario":    Droplets,
  "Área Administrativa":   Briefcase,
  "Área Común":            Trees,
}

const TIPO_COLOR: Record<string, { bg: string; text: string; border: string; dot: string }> = {
  "Aula":                { bg: "bg-blue-50 dark:bg-blue-950/30",    text: "text-blue-600 dark:text-blue-400",    border: "border-blue-200 dark:border-blue-800",    dot: "bg-blue-500"    },
  "Laboratorio":         { bg: "bg-violet-50 dark:bg-violet-950/30",text: "text-violet-600 dark:text-violet-400",border: "border-violet-200 dark:border-violet-800",dot: "bg-violet-500"  },
  "Taller":              { bg: "bg-orange-50 dark:bg-orange-950/30",text: "text-orange-600 dark:text-orange-400",border: "border-orange-200 dark:border-orange-800",dot: "bg-orange-500"  },
  "Servicio Sanitario":  { bg: "bg-teal-50 dark:bg-teal-950/30",   text: "text-teal-600 dark:text-teal-400",   border: "border-teal-200 dark:border-teal-800",   dot: "bg-teal-500"    },
  "Área Administrativa": { bg: "bg-slate-50 dark:bg-slate-900/50",  text: "text-slate-600 dark:text-slate-400",  border: "border-slate-200 dark:border-slate-700",  dot: "bg-slate-500"   },
  "Área Común":          { bg: "bg-emerald-50 dark:bg-emerald-950/30",text:"text-emerald-600 dark:text-emerald-400",border:"border-emerald-200 dark:border-emerald-800",dot:"bg-emerald-500"},
}

const FALLBACK_COLOR = { bg: "bg-muted", text: "text-muted-foreground", border: "border-border", dot: "bg-muted-foreground" }

const CATEGORIA_LABEL: Record<CategoriaEvaluacion, string> = {
  SALONES: "Salones",
  SANITARIOS: "Sanitarios",
  AREAS_COMUNES: "Áreas Comunes",
}

const CATEGORIA_OPTIONS: { value: CategoriaEvaluacion; label: string }[] = [
  { value: "SALONES",      label: "Salones" },
  { value: "SANITARIOS",   label: "Sanitarios" },
  { value: "AREAS_COMUNES",label: "Áreas Comunes" },
]

// ─── Component ────────────────────────────────────────────────────────────────

export function EdificioManager({ isAdmin }: { isAdmin: boolean }) {
  const [step, setStep]               = useState<Step>("tipo")
  const [selectedTipo, setSelectedTipo]   = useState<TipoItem | null>(null)
  const [selectedGrupo, setSelectedGrupo] = useState<GrupoItem | null>(null)

  const [tipos,    setTipos]    = useState<TipoItem[]>([])
  const [grupos,   setGrupos]   = useState<GrupoItem[]>([])
  const [espacios, setEspacios] = useState<EspacioItem[]>([])
  const [loading,  setLoading]  = useState(false)

  const [open,          setOpen]          = useState(false)
  const [dialogMode,    setDialogMode]    = useState<"add" | "edit">("add")
  const [editTarget,    setEditTarget]    = useState<AnyItem | null>(null)
  const [formNombre,    setFormNombre]    = useState("")
  const [formPiso,      setFormPiso]      = useState("")
  const [formCategoria, setFormCategoria] = useState<CategoriaEvaluacion>("SALONES")
  const [saving,        setSaving]        = useState(false)

  // ── loaders ──────────────────────────────────────────────────────────────────
  const loadTipos = useCallback(() => {
    setLoading(true)
    fetch("/api/tipos-espacio?includeInactive=true")
      .then(r => r.json()).then(d => { setTipos(d); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  const loadGrupos = useCallback((tipoId: number) => {
    setLoading(true)
    fetch(`/api/grupos?idTipoEspacio=${tipoId}&includeInactive=true`)
      .then(r => r.json()).then(d => { setGrupos(d); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  const loadEspacios = useCallback((grupoId: number, tipoId: number) => {
    setLoading(true)
    fetch(`/api/espacios?idGrupo=${grupoId}&idTipoEspacio=${tipoId}&includeInactive=true`)
      .then(r => r.json()).then(d => { setEspacios(d); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  useEffect(() => { loadTipos() }, [loadTipos])

  function reloadCurrent() {
    if (step === "tipo") loadTipos()
    else if (step === "grupo") loadGrupos(selectedTipo!.id)
    else loadEspacios(selectedGrupo!.id, selectedTipo!.id)
  }

  // ── navigation ────────────────────────────────────────────────────────────────
  function selectTipo(tipo: TipoItem) {
    setSelectedTipo(tipo); setSelectedGrupo(null); setEspacios([])
    loadGrupos(tipo.id); setStep("grupo")
  }
  function selectGrupo(grupo: GrupoItem) {
    setSelectedGrupo(grupo)
    loadEspacios(grupo.id, selectedTipo!.id); setStep("espacio")
  }
  function jumpTo(target: Step) {
    if (target === "tipo") { setStep("tipo"); setSelectedTipo(null); setSelectedGrupo(null); setGrupos([]); setEspacios([]) }
    else if (target === "grupo" && selectedTipo) { setStep("grupo"); setSelectedGrupo(null); setEspacios([]) }
  }

  // ── toggle ────────────────────────────────────────────────────────────────────
  async function toggleActivo(item: AnyItem) {
    const newActivo = !(item as { activo: boolean }).activo
    if (step === "tipo")    setTipos(p => p.map(t => t.id === item.id ? { ...t, activo: newActivo } : t))
    else if (step === "grupo") setGrupos(p => p.map(g => g.id === item.id ? { ...g, activo: newActivo } : g))
    else setEspacios(p => p.map(e => e.id === item.id ? { ...e, activo: newActivo } : e))
    const ep = step === "tipo" ? `/api/tipos-espacio/${item.id}` : step === "grupo" ? `/api/grupos/${item.id}` : `/api/espacios/${item.id}`
    const res = await fetch(ep, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ activo: newActivo }) })
    if (!res.ok) reloadCurrent()
  }

  // ── dialog ────────────────────────────────────────────────────────────────────
  function openAdd() {
    setDialogMode("add"); setEditTarget(null); setFormNombre(""); setFormPiso(""); setFormCategoria("SALONES"); setOpen(true)
  }
  function openEdit(item: AnyItem) {
    setDialogMode("edit"); setEditTarget(item)
    if (step === "tipo")         { const t = item as TipoItem; setFormNombre(t.nombre); setFormCategoria(t.categoriaEvaluacion) }
    else if (step === "grupo")   setFormNombre((item as GrupoItem).nombre)
    else { const e = item as EspacioItem; setFormNombre(e.espacio); setFormPiso(e.piso ?? "") }
    setOpen(true)
  }
  async function handleSave() {
    if (!formNombre.trim()) return
    setSaving(true)
    if (dialogMode === "add") {
      if (step === "tipo")       await fetch("/api/tipos-espacio", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ nombre: formNombre.trim(), categoriaEvaluacion: formCategoria }) })
      else if (step === "grupo") await fetch("/api/grupos", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ nombre: formNombre.trim() }) })
      else                       await fetch("/api/espacios", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ espacio: formNombre.trim(), piso: formPiso.trim() || null, idGrupo: selectedGrupo!.id, idTipoEspacio: selectedTipo!.id }) })
    } else {
      const ep = step === "tipo" ? `/api/tipos-espacio/${editTarget!.id}` : step === "grupo" ? `/api/grupos/${editTarget!.id}` : `/api/espacios/${editTarget!.id}`
      const body = step === "tipo" ? { nombre: formNombre.trim(), categoriaEvaluacion: formCategoria } : step === "grupo" ? { nombre: formNombre.trim() } : { espacio: formNombre.trim(), piso: formPiso.trim() || null }
      await fetch(ep, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) })
    }
    setSaving(false); setOpen(false); reloadCurrent()
  }

  // ── derived ───────────────────────────────────────────────────────────────────
  const list: AnyItem[] = step === "tipo" ? tipos : step === "grupo" ? grupos : espacios
  const addLabel = step === "tipo" ? "Nuevo tipo" : step === "grupo" ? "Nuevo edificio" : "Nuevo espacio"
  const dialogTitle = dialogMode === "add" ? addLabel : `Editar ${step === "tipo" ? "tipo" : step === "grupo" ? "edificio" : "espacio"}`

  return (
    <div className="space-y-5">

      {/* ── Breadcrumb path ─────────────────────────────────────────────────── */}
      <div className="flex items-center gap-1.5 text-sm">
        <button
          type="button"
          onClick={() => jumpTo("tipo")}
          className={cn(
            "px-2.5 py-1 rounded-md font-medium transition-colors",
            step === "tipo"
              ? "bg-primary/10 text-primary"
              : "text-muted-foreground hover:text-foreground hover:bg-muted cursor-pointer"
          )}
        >
          Tipos
        </button>

        {selectedTipo && (
          <>
            <ChevronRight className="h-3.5 w-3.5 text-muted-foreground/40 shrink-0" />
            <button
              type="button"
              onClick={() => jumpTo("grupo")}
              className={cn(
                "px-2.5 py-1 rounded-md font-medium transition-colors max-w-[160px] truncate",
                step === "grupo"
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted cursor-pointer"
              )}
            >
              {selectedTipo.nombre}
            </button>
          </>
        )}

        {selectedGrupo && (
          <>
            <ChevronRight className="h-3.5 w-3.5 text-muted-foreground/40 shrink-0" />
            <span className="px-2.5 py-1 rounded-md font-medium bg-primary/10 text-primary max-w-[160px] truncate">
              {selectedGrupo.nombre}
            </span>
          </>
        )}

        {loading && <Loader2 className="h-3.5 w-3.5 animate-spin text-muted-foreground ml-1" />}
      </div>

      {/* ── Grid panel ──────────────────────────────────────────────────────── */}
      <div className="rounded-xl border border-border bg-card overflow-hidden">

        {/* Panel header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-border bg-muted/20">
          <div>
            <h2 className="font-display font-semibold text-sm">
              {step === "tipo"   ? "Tipos de espacio"
               : step === "grupo" ? `Edificios — ${selectedTipo?.nombre}`
               :                    `Espacios — ${selectedGrupo?.nombre}`}
            </h2>
            <p className="text-[11px] text-muted-foreground mt-0.5">
              {list.length} {step === "tipo" ? "tipos" : step === "grupo" ? "edificios" : "espacios"}
              {" · "}
              {list.filter(i => (i as { activo: boolean }).activo).length} activos
            </p>
          </div>
          {isAdmin && (
            <Button size="sm" variant="outline" className="gap-1.5 h-8 text-xs" onClick={openAdd}>
              <Plus className="h-3.5 w-3.5" />
              {addLabel}
            </Button>
          )}
        </div>

        {/* Loading */}
        {loading && (
          <div className="flex items-center justify-center py-14 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin mr-2" />
            Cargando...
          </div>
        )}

        {/* Empty */}
        {!loading && list.length === 0 && (
          <div className="flex flex-col items-center justify-center py-14 text-center space-y-1">
            <Building2 className="h-8 w-8 text-muted-foreground/30 mb-1" />
            <p className="text-sm font-medium text-muted-foreground">Sin elementos</p>
            {isAdmin && <p className="text-xs text-muted-foreground/70">Usa "{addLabel}" para agregar el primero</p>}
          </div>
        )}

        {/* ── TIPOS — card grid ────────────────────────────────────────────── */}
        {!loading && step === "tipo" && list.length > 0 && (
          <div className="p-4 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {(list as TipoItem[]).map(tipo => {
              const Icon  = TIPO_ICON[tipo.nombre] ?? Building2
              const color = TIPO_COLOR[tipo.nombre] ?? FALLBACK_COLOR
              return (
                <div
                  key={tipo.id}
                  className={cn(
                    "group relative rounded-xl border p-4 transition-all duration-150",
                    tipo.activo ? cn(color.bg, color.border) : "bg-muted/30 border-border opacity-60"
                  )}
                >
                  {/* Navigate trigger */}
                  <button
                    type="button"
                    onClick={() => selectTipo(tipo)}
                    className="absolute inset-0 rounded-xl"
                    aria-label={`Ver grupos de ${tipo.nombre}`}
                  />

                  <div className="relative flex flex-col gap-3 pointer-events-none">
                    <div className="flex items-start justify-between">
                      <div className={cn("flex items-center justify-center w-9 h-9 rounded-lg", tipo.activo ? color.bg : "bg-muted")}>
                        <Icon className={cn("h-4 w-4", tipo.activo ? color.text : "text-muted-foreground")} />
                      </div>
                      <span className={cn(
                        "text-[10px] font-semibold px-1.5 py-0.5 rounded-full",
                        tipo.activo ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-400" : "bg-muted text-muted-foreground"
                      )}>
                        {tipo.activo ? "Activo" : "Inactivo"}
                      </span>
                    </div>

                    <div>
                      <p className="text-sm font-semibold leading-tight">{tipo.nombre}</p>
                      <p className={cn("text-[11px] mt-0.5", tipo.activo ? color.text : "text-muted-foreground")}>
                        {CATEGORIA_LABEL[tipo.categoriaEvaluacion]}
                      </p>
                    </div>

                    <div className={cn("flex items-center gap-1 text-[11px] font-medium", tipo.activo ? color.text : "text-muted-foreground")}>
                      <span>Ver edificios</span>
                      <ChevronRight className="h-3 w-3" />
                    </div>
                  </div>

                  {/* Admin actions — appear on hover, above overlay */}
                  {isAdmin && (
                    <div className="relative z-10 flex gap-0.5 mt-2 pointer-events-auto border-t border-border/50 pt-2">
                      <button
                        type="button"
                        onClick={e => { e.stopPropagation(); openEdit(tipo) }}
                        className="flex items-center gap-1 px-2 py-1 rounded-md text-[10px] font-medium text-muted-foreground hover:text-foreground hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
                        title="Editar"
                      >
                        <Pencil className="h-3 w-3" /> Editar
                      </button>
                      <button
                        type="button"
                        onClick={e => { e.stopPropagation(); toggleActivo(tipo) }}
                        className="flex items-center gap-1 px-2 py-1 rounded-md text-[10px] font-medium text-muted-foreground hover:text-foreground hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
                        title={tipo.activo ? "Desactivar" : "Activar"}
                      >
                        {tipo.activo ? <><EyeOff className="h-3 w-3" /> Desactivar</> : <><Eye className="h-3 w-3" /> Activar</>}
                      </button>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}

        {/* ── GRUPOS — list with accents ───────────────────────────────────── */}
        {!loading && step === "grupo" && list.length > 0 && (
          <div className="divide-y divide-border">
            {(list as GrupoItem[]).map(grupo => (
              <div
                key={grupo.id}
                className="flex items-center gap-3 px-5 py-3.5 hover:bg-muted/30 transition-colors group"
              >
                <div className={cn(
                  "flex items-center justify-center w-8 h-8 rounded-lg shrink-0",
                  grupo.activo ? "bg-primary/10" : "bg-muted"
                )}>
                  <Building2 className={cn("h-4 w-4", grupo.activo ? "text-primary" : "text-muted-foreground/50")} />
                </div>

                <button
                  type="button"
                  onClick={() => selectGrupo(grupo)}
                  className="flex-1 text-left min-w-0"
                >
                  <p className={cn(
                    "text-sm font-medium truncate transition-colors group-hover:text-primary",
                    !grupo.activo && "line-through text-muted-foreground group-hover:text-muted-foreground"
                  )}>
                    {grupo.nombre}
                  </p>
                </button>

                <div className="flex items-center gap-2 shrink-0">
                  <span className={cn(
                    "text-[10px] font-semibold px-2 py-0.5 rounded-full",
                    grupo.activo ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-400" : "bg-muted text-muted-foreground"
                  )}>
                    {grupo.activo ? "Activo" : "Inactivo"}
                  </span>

                  {isAdmin && (
                    <div className="flex gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        type="button"
                        onClick={() => openEdit(grupo)}
                        className="p-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                        title="Editar"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleActivo(grupo)}
                        className="p-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                        title={grupo.activo ? "Desactivar" : "Activar"}
                      >
                        {grupo.activo ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                      </button>
                    </div>
                  )}

                  <ChevronRight className="h-4 w-4 text-muted-foreground/40 group-hover:text-primary group-hover:translate-x-0.5 transition-all" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ── ESPACIOS — compact 2-col grid ───────────────────────────────── */}
        {!loading && step === "espacio" && list.length > 0 && (
          <div className="p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {(list as EspacioItem[]).map(esp => (
              <div
                key={esp.id}
                className={cn(
                  "group flex items-center gap-3 rounded-lg border px-3.5 py-3 transition-colors",
                  esp.activo ? "bg-card border-border hover:border-primary/30 hover:bg-primary/3" : "bg-muted/30 border-border opacity-60"
                )}
              >
                <div className={cn(
                  "flex items-center justify-center w-7 h-7 rounded-md shrink-0",
                  esp.activo ? "bg-primary/10" : "bg-muted"
                )}>
                  <DoorOpen className={cn("h-3.5 w-3.5", esp.activo ? "text-primary" : "text-muted-foreground/50")} />
                </div>

                <div className="min-w-0 flex-1">
                  <p className={cn(
                    "text-sm font-medium truncate",
                    !esp.activo && "line-through text-muted-foreground"
                  )}>
                    {esp.espacio}
                  </p>
                  {esp.piso && (
                    <p className="text-[11px] text-muted-foreground truncate">{esp.piso}</p>
                  )}
                </div>

                {isAdmin && (
                  <div className="flex gap-0.5 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      type="button"
                      onClick={() => openEdit(esp)}
                      className="p-1 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                      title="Editar"
                    >
                      <Pencil className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleActivo(esp)}
                      className="p-1 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                      title={esp.activo ? "Desactivar" : "Activar"}
                    >
                      {esp.activo ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ── Dialog ──────────────────────────────────────────────────────────── */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>{dialogTitle}</DialogTitle>
            <DialogDescription className="sr-only">{dialogTitle}</DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-1">
            <div className="space-y-1.5">
              <Label htmlFor="dlg-nombre">
                {step === "espacio" ? "Nombre del espacio" : "Nombre"}
              </Label>
              <Input
                id="dlg-nombre"
                value={formNombre}
                onChange={e => setFormNombre(e.target.value)}
                placeholder={step === "tipo" ? "Ej. Aula" : step === "grupo" ? "Ej. Bloque A1" : "Ej. B1-001"}
                onKeyDown={e => e.key === "Enter" && handleSave()}
                autoFocus
              />
            </div>

            {step === "tipo" && (
              <div className="space-y-1.5">
                <Label>Categoría de evaluación</Label>
                <Select value={formCategoria} onValueChange={v => setFormCategoria(v as CategoriaEvaluacion)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {CATEGORIA_OPTIONS.map(o => (
                      <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            {step === "espacio" && (
              <div className="space-y-1.5">
                <Label htmlFor="dlg-piso">Piso (opcional)</Label>
                <Input
                  id="dlg-piso"
                  value={formPiso}
                  onChange={e => setFormPiso(e.target.value)}
                  placeholder="Ej. 1er Piso"
                  onKeyDown={e => e.key === "Enter" && handleSave()}
                />
              </div>
            )}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Cancelar</Button>
            <Button onClick={handleSave} disabled={saving || !formNombre.trim()}>
              {saving ? <><Loader2 className="h-4 w-4 animate-spin mr-1.5" />Guardando…</> : "Guardar"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
