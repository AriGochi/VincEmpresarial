# Catálogo de Componentes

## Layout

### `Sidebar` — `src/components/layout/Sidebar.tsx`

Barra de navegación lateral colapsable. Solo visible en `lg+`. Estado persiste en localStorage vía `useUIStore.sidebarCollapsed`.

**Elementos:**
- Logo con icono `Monitor` y texto "GIMI" (oculto al colapsar)
- Botón `PanelLeftClose` / `PanelLeftOpen` para colapsar/expandir
- Links de navegación con indicador activo (barra izquierda de 3px)
- En modo colapsado: solo iconos + tooltips al hover
- Footer con versión y `ThemeToggle`

**Items de navegación:**

| Ícono | Label | Ruta |
|---|---|---|
| LayoutDashboard | Panel Principal | `/dashboard` |
| Building2 | Edificios | `/edificios` |
| Users | Personal | `/personal` |
| BarChart3 | Analíticas | `/analiticas` |

---

### `Header` — `src/components/layout/Header.tsx`

Barra superior sticky.

**Elementos:**
- Botón de menú móvil (`< lg`) → abre Sheet con el Sidebar
- Campana de notificaciones con punto de acento
- Separador vertical
- Menú de usuario: avatar con iniciales, nombre, badge de rol coloreado, cerrar sesión

**Props:**
```typescript
{
  userName?: string | null
  userEmail?: string | null
  userRole?: string | null
}
```

---

### `ThemeToggle` — `src/components/layout/ThemeToggle.tsx`

Alterna entre tema claro y oscuro con `next-themes`.

---

### `PageBreadcrumb` — `src/components/layout/Breadcrumb.tsx`

**Props:**
```typescript
{
  segments: Array<{ label: string; href?: string }>
}
```

---

## Dashboard

### `StatsCard` — `src/components/dashboard/StatsCard.tsx`

Tarjeta horizontal con barra de acento lateral coloreada.

**Props:**
```typescript
{
  title: string
  value: number | string
  description?: string
  icon: LucideIcon
  iconColor?: string       // ej. "text-primary"
  accentColor?: string     // ej. "bg-primary"
  trend?: { value: number; label: string; positive?: boolean }
}
```

---

### `ReportsFilters` — `src/components/dashboard/ReportsFilters.tsx`

Controles de filtrado. Escribe en `useUIStore`. Carga tipos de ubicación dinámicamente desde `/api/tipos-espacio`.

**Filtros:** Tipo de ubicación · Estado · Fecha desde · Fecha hasta · Botón "Limpiar"

---

### `ReportsTable` — `src/components/dashboard/ReportsTable.tsx`

Tabla de reportes sin hooks. **Columnas:** Fecha · Solicitante · Tipo · Edificio/Espacio · Estado · Ver

---

### `DashboardClient` — `src/components/dashboard/DashboardClient.tsx`

Client Component. Observa `useUIStore.filters`, hace fetch reactivo a `/api/reportes`, renderiza `ReportsTable` + `TablePagination`. Maneja errores de red con try/catch/finally.

---

### `ExportButton` — `src/components/dashboard/ExportButton.tsx`

Exporta reportes filtrados a Excel. Lee filtros de `useUIStore`, llama `GET /api/reportes?pageSize=1000`, ejecuta `exportReportesToExcel()`.

---

## Formulario de Inspección

El formulario usa 4 step-cards numeradas con barra de acciones sticky al fondo.

### `ReporteForm` — `src/components/reportes/ReporteForm.tsx`

Client Component principal.

- Inicializa `useForm` con `zodResolver(reporteFormSchema)`
- Detecta borrador → muestra `DraftBanner`
- Gestiona `categoriaEvaluacion` para pasar a `EvaluacionSection`
- "Guardar borrador" → `useReporteFormStore`
- "Enviar reporte" → `POST /api/reportes` → redirige a `/reportes/[id]`

---

### `DraftBanner` — `src/components/reportes/DraftBanner.tsx`

Alerta que aparece cuando hay borrador en localStorage.

**Props:** `{ onRestore: () => void }`

---

### `ConditionCard` — `src/components/reportes/ConditionCard.tsx`

Tarjeta de evaluación de criterio individual. Reemplaza al antiguo `ToggleField`.

**Props:**
```typescript
{
  id: string
  label: string
  icon?: LucideIcon
  value: 0 | 1 | 2 | 3    // 0=sin evaluar, 1=Bien, 2=Regular, 3=Mal
  onChange: (v: ConditionLevel) => void
}
```

**Comportamiento:** 3 pills (Bien/Regular/Mal). Al seleccionar, la tarjeta completa cambia color (verde/ámbar/rojo). Re-click deselecciona.

---

### `FormSectionHeader` — `src/components/reportes/FormSectionHeader.tsx`

Encabezado de sección con ícono, título y descripción.

---

### Secciones del formulario

| Componente | Descripción | Archivo |
|---|---|---|
| `InfoGeneralSection` | `nombreSolicitante`, `fechaInspeccion`. Detecta personal nuevo. | `sections/InfoGeneralSection.tsx` |
| `LocationPicker` | Navegación jerárquica tipo→grupo→espacio. Tipos como grid de tarjetas coloreadas. | `sections/LocationPicker.tsx` |
| `EvaluacionSection` | "Estado del Inmueble". Renderiza `ConditionCard` por cada criterio según `categoriaEvaluacion`. | `sections/EvaluacionSection.tsx` |
| `ComentariosSection` | `descripcion` (textarea). | `sections/ComentariosSection.tsx` |

**`LocationPicker`** — flujo de 3 pasos:
1. **Tipo** — grid de tarjetas con icono y color por tipo
2. **Grupo** — lista con dot indicator y chevron animado
3. **Espacio** — grid compacto 3 columnas con check al seleccionar

Al seleccionar tipo → fetch `/api/grupos?idTipoEspacio=N` + llama `onCategoriaChange`.
Al seleccionar grupo → fetch `/api/espacios?idGrupo=N&idTipoEspacio=M`.

**`EvaluacionSection`** — criterios por categoría:
- `SALONES`: limpieza, mobiliario, pantalla, pizarrón, bote de basura + nivel uso bote
- `SANITARIOS`: limpieza general, estado sanitarios, papel higiénico, jabón, toallas, botes + llaves en mal estado
- `AREAS_COMUNES`: limpieza general, jardinería, mobiliario exterior, botes, iluminación, accesibilidad

---

## Vista Detalle del Reporte

### `ReporteHeader` — `src/components/detalle/ReporteHeader.tsx`

Encabezado con número de reporte, `StatusBadge` y timestamps.

---

### `InfoGrid` — `src/components/detalle/InfoGrid.tsx`

Grid 2×2 con datos básicos: solicitante, fecha de inspección, tipo de ubicación, edificio/espacio.

---

### `EvaluacionChecklist` — `src/components/detalle/EvaluacionChecklist.tsx`

Renderiza el JSON de evaluación como lista de criterios read-only.

**Props:**
```typescript
{
  evaluacion: Record<string, number> | null
  categoria: string | null | undefined    // CategoriaEvaluacion del TipoEspacio
}
```

Muestra badge coloreado por nivel: **Bien** (verde) · **Regular** (ámbar) · **Mal** (rojo) · *Sin evaluar* (gris). Criterios tipo `count` muestran el número.

---

### `EstadoSidebar` — `src/components/detalle/EstadoSidebar.tsx`

Panel lateral de gestión de estado. Client Component.

- Muestra `StatusBadge` con estado actual
- ADMIN / TECNICO con reporte no ATENDIDO: botones de transición de estado
- `PENDIENTE` → "Iniciar atención" → abre `AsignarTareaModal`
- `EN_PROCESO` → "Marcar como resuelto" → abre `AsignarTareaModal`

---

### `AsignarTareaModal` — `src/components/detalle/AsignarTareaModal.tsx`

Dialog con formulario: área responsable + observaciones técnicas.
Al enviar: `PATCH /api/reportes/[id]` → `router.refresh()`.

---

### `BitacoraPanel` — `src/components/detalle/BitacoraPanel.tsx`

Bitácora de acciones del reporte. Solo visible para ADMIN.

---

## Analíticas

### `AnaliticasClient` — `src/components/analiticas/AnaliticasClient.tsx`

Client Component. Gestiona selector de período (7d/30d/90d/Todo) usando `presetRange()` de `lib/analiticas.ts`.

**Secciones:**
- Banda KPI con 6 métricas inline + barra de tasa de resolución global
- Trend: `AreaChart` con gradiente
- Donut de distribución por tipo de espacio + leyenda custom
- Ranking de áreas con barras de progreso y % resolución
- Top 10 edificios como `BarChart` horizontal
- Tabla de eficiencia con progress bars coloreadas

---

## Edificios

### `EdificioManager` — `src/components/edificios/EdificioManager.tsx`

Client Component. Navegación jerárquica TipoEspacio → Grupo → Espacio.

**Niveles:**
- **Tipos**: grid 2–4 cols, tarjetas coloreadas por tipo con icono representativo
- **Grupos**: lista con icono `Building2`, acciones en hover
- **Espacios**: grid 3 cols de tarjetas compactas con `DoorOpen`

Acciones admin (edit / toggle activo) visibles en hover. Dialog único reutilizable para add/edit.

---

## Componentes UI compartidos

### `StatusBadge` — `src/components/ui/StatusBadge.tsx`

| Estado | Color |
|---|---|
| PENDIENTE | Ámbar |
| EN_PROCESO | Azul |
| ATENDIDO | Esmeralda |

### `UserAvatar` — `src/components/ui/UserAvatar.tsx`

Avatar con iniciales. Color de fondo varía según primera letra del nombre.

### `EmptyState` — `src/components/ui/EmptyState.tsx`

Estado vacío centrado con ícono, título y descripción.

---

## shadcn/ui instalados

`alert` · `avatar` · `badge` · `breadcrumb` · `button` · `calendar` · `card` · `dialog` · `dropdown-menu` · `form` · `input` · `label` · `popover` · `select` · `separator` · `sheet` · `skeleton` · `switch` · `table` · `textarea` · `tooltip`
