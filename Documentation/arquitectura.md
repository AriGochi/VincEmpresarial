# Arquitectura del Proyecto

## Stack tecnológico

| Capa | Tecnología | Versión |
|---|---|---|
| Framework | Next.js (App Router) | 16.2.1 |
| Lenguaje | TypeScript | 5.x |
| Base de datos | MySQL | 8 |
| ORM | Prisma | 6.x |
| Autenticación | NextAuth.js v5 beta | 5.0.0-beta.30 |
| Estado global | Zustand (con persist) | 5.x |
| Formularios | react-hook-form + Zod | 7.x / 4.x |
| UI Components | shadcn/ui (Radix UI) | — |
| Styling | Tailwind CSS v4 (OKLCH) | 4.x |
| Iconos | Lucide React | 1.x |
| Tema | next-themes (class strategy) | 0.4.x |
| Exportación | xlsx (SheetJS) | 0.18.x |
| Gráficas | Recharts | 3.x |

## Estructura de directorios

```
gimi/
├── prisma/
│   ├── schema.prisma          # Schema de la base de datos
│   └── seed.ts                # Datos de prueba iniciales
│
├── src/
│   ├── app/                   # Next.js App Router
│   │   ├── (auth)/            # Grupo de rutas sin sidebar
│   │   │   └── login/
│   │   ├── (dashboard)/       # Grupo de rutas con sidebar + header
│   │   │   ├── layout.tsx     # AppShell: sidebar + header
│   │   │   ├── dashboard/
│   │   │   ├── reportes/
│   │   │   │   ├── nuevo/
│   │   │   │   └── [id]/
│   │   │   ├── edificios/
│   │   │   ├── personal/
│   │   │   └── analiticas/
│   │   ├── api/               # API Routes
│   │   │   ├── auth/[...nextauth]/
│   │   │   ├── reportes/
│   │   │   ├── espacios/
│   │   │   ├── grupos/
│   │   │   ├── tipos-espacio/
│   │   │   ├── areas/
│   │   │   ├── personal/
│   │   │   ├── usuarios/
│   │   │   ├── stats/
│   │   │   └── analiticas/
│   │   ├── layout.tsx         # Root layout: ThemeProvider, fuentes
│   │   ├── page.tsx           # Redirige a /dashboard
│   │   ├── error.tsx          # Error boundary global
│   │   └── not-found.tsx      # Página 404
│   │
│   ├── components/
│   │   ├── ui/                # Primitivos shadcn/ui + componentes compartidos
│   │   ├── layout/            # Sidebar, Header, Breadcrumb, ThemeToggle
│   │   ├── dashboard/         # Componentes del panel principal
│   │   ├── reportes/          # Formulario de inspección y secciones
│   │   ├── detalle/           # Vista de detalle del reporte
│   │   ├── analiticas/        # Gráficas y métricas
│   │   └── edificios/         # Gestión de ubicaciones
│   │
│   ├── lib/
│   │   ├── auth.ts            # Configuración NextAuth (Node.js)
│   │   ├── prisma.ts          # Singleton del cliente Prisma
│   │   ├── analiticas.ts      # Queries de analíticas y tipos
│   │   ├── normalizar.ts      # Normalización de strings para búsqueda
│   │   ├── utils.ts           # Función cn() de Tailwind
│   │   ├── validations/       # Schemas Zod
│   │   └── utils/             # Utilidades (fechas, export, estados)
│   │
│   ├── store/                 # Stores Zustand
│   │   ├── useUIStore.ts      # Filtros dashboard + sidebarCollapsed
│   │   └── useReporteFormStore.ts  # Draft del formulario de reporte
│   ├── types/                 # Augmentación de tipos TypeScript
│   └── generated/             # Código generado por Prisma (no editar)
│
├── auth.config.ts             # Config NextAuth edge-safe (sin Prisma)
├── middleware.ts              # Protección de rutas
├── next.config.ts             # output: standalone (para Docker)
├── docker-compose.yml
└── .env / .env.example
```

## Decisiones de arquitectura

### Route Groups
Dos route groups de Next.js App Router:
- `(auth)` — rutas sin layout de app (solo login)
- `(dashboard)` — rutas con el AppShell (sidebar + header), requieren autenticación

### NextAuth v5 — split de configuración
NextAuth v5 beta requiere separar la configuración en dos archivos para soportar el Edge Runtime en el middleware:

```
auth.config.ts          ← Edge-safe (sin imports Node.js)
                           Define: páginas, callbacks de JWT/session, authorized()
src/lib/auth.ts         ← Node.js only
                           Define: PrismaAdapter, Credentials provider (bcrypt)
middleware.ts           ← Usa auth.config.ts para proteger rutas
```

### Prisma 6 — cliente generado en output custom
El cliente se genera en `src/generated/prisma/` (no en `node_modules/@prisma/client`):

```typescript
import { PrismaClient } from "@/generated/prisma/client"
```

El Dockerfile copia explícitamente este directorio al runner ya que incluye el binario nativo del motor de consultas.

### Evaluación dinámica por categoría
El campo `evaluacion` en `Reporte` es un `Json` cuya estructura varía según `categoriaEvaluacion` del tipo de espacio:

```typescript
// SALONES
{ limpieza: 0-3, mobiliario: 0-3, pantalla: 0-3, pizarron: 0-3,
  bote_basura: 0-3, nivel_uso_bote: 1-5 }

// SANITARIOS
{ limpieza_general: 0-3, estado_sanitarios: 0-3, papel_higienico: 0-3,
  jabon: 0-3, toallas_papel: 0-3, botes_basura: 0-3,
  funcionamiento_llaves: number }

// AREAS_COMUNES
{ limpieza_general: 0-3, estado_jardineria: 0-3, mobiliario_exterior: 0-3,
  botes_basura: 0-3, iluminacion: 0-3, accesibilidad: 0-3 }
```

Escala de condición: `0` = sin evaluar · `1` = Bien · `2` = Regular · `3` = Mal

### Sidebar colapsable
`useUIStore.sidebarCollapsed` persiste en localStorage. Al colapsar, el sidebar muestra solo iconos (w-[60px]); expandido muestra iconos + etiquetas (w-60). Los tooltips aparecen en modo colapsado.

### Zustand con persist parcial
`useUIStore` persiste solo `sidebarCollapsed` en localStorage. Los filtros del dashboard no se persisten, se reinician al recargar.

```typescript
partialize: (state) => ({ sidebarCollapsed: state.sidebarCollapsed })
```

### Zod v4 con react-hook-form
Los campos del schema no usan `.default()`. Los valores por defecto se definen en `useForm({ defaultValues: ... })` para evitar errores de tipado entre tipos de entrada y salida de Zod v4.

## Flujo de datos — Dashboard

```
DashboardPage (Server Component)
  ├── getStats() → Prisma directo → StatsCards (columna derecha)
  └── <DashboardClient /> (Client Component)
        ├── useUIStore (filtros reactivos)
        ├── useEffect → fetch /api/reportes?filtros
        ├── → ReportsTable
        └── → TablePagination
```

## Flujo de datos — Formulario de reporte

```
/reportes/nuevo (Server Component)
  └── <ReporteForm /> (Client Component)
        ├── useReporteFormStore (draft en localStorage)
        ├── react-hook-form + zodResolver
        ├── Step 1: InfoGeneralSection
        ├── Step 2: LocationPicker → fetch /api/tipos-espacio, /api/grupos, /api/espacios
        ├── Step 3: EvaluacionSection (criterios por categoría + ConditionCard)
        ├── Step 4: ComentariosSection
        └── onSubmit → POST /api/reportes → redirect /reportes/[id]
```

## Flujo de datos — Detalle del reporte

```
/reportes/[id] (Server Component)
  ├── prisma.reporte.findUnique() — incluye espacio.tipoEspacio.categoriaEvaluacion
  ├── <ReporteHeader />, <InfoGrid />, <EvaluacionChecklist (categoria) />
  └── <EstadoSidebar /> (Client Component)
        ├── <AsignarTareaModal />
        │     └── PATCH /api/reportes/[id]
        └── router.refresh() → re-fetch datos del server
```
