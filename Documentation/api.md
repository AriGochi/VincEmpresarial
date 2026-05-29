# API Reference

Todos los endpoints requieren autenticación. Sin sesión activa retornan `401`.

Base URL en desarrollo: `http://localhost:3000/api`

---

## Reportes

### `GET /api/reportes`

Lista paginada de reportes (`isDraft: false`).

**Query params:**

| Param | Tipo | Descripción |
|---|---|---|
| `estado` | `PENDIENTE\|EN_PROCESO\|ATENDIDO` | Filtrar por estado |
| `tipoUbicacion` | string | Filtrar por tipo (valor exacto de `TipoEspacio.nombre`) |
| `fechaDesde` | `YYYY-MM-DD` | Fecha mínima de creación |
| `fechaHasta` | `YYYY-MM-DD` | Fecha máxima de creación |
| `page` | number | Página (default: 1) |
| `pageSize` | number | Registros por página (default: 10, max: 50) |

**Respuesta:**
```json
{
  "data": [
    {
      "id": 1,
      "fechaCreacion": "2026-05-01T10:00:00.000Z",
      "nombreSolicitante": "María García",
      "tipoUbicacion": "Aula",
      "estado": "PENDIENTE",
      "espacio": {
        "espacio": "B1-001",
        "grupo": { "nombre": "Bloque_A1" }
      }
    }
  ],
  "total": 48,
  "page": 1,
  "pageSize": 10
}
```

---

### `POST /api/reportes`

Crea un nuevo reporte.

**Body:**
```json
{
  "nombreSolicitante": "María García",
  "fechaInspeccion": "2026-05-01",
  "tipoUbicacion": "Aula",
  "idEspacio": 1,
  "descripcion": "Luminaria dañada",
  "evaluacion": {
    "limpieza": 1,
    "mobiliario": 2,
    "pantalla": 3,
    "pizarron": 1,
    "bote_basura": 0,
    "nivel_uso_bote": 3
  },
  "isDraft": false
}
```

Valores de evaluación: `0` = sin evaluar · `1` = Bien · `2` = Regular · `3` = Mal

**Respuesta:** `201` con el objeto `Reporte` creado.

---

### `GET /api/reportes/[id]`

Reporte por ID con todas sus relaciones.

**Respuesta incluye:** `espacio.grupo`, `espacio.tipoEspacio`, `creadoPor`, `personalResponsable`, `logAcciones`

**Errores:** `404` si no existe.

---

### `PATCH /api/reportes/[id]`

Actualiza estado y/o datos de atención.

**Body (campos opcionales):**
```json
{
  "estado": "EN_PROCESO",
  "areaResponsable": "Mantenimiento",
  "observaciones": "Se revisará el sistema eléctrico",
  "personalResponsableId": 5
}
```

**Comportamiento automático:**
- `EN_PROCESO` → `fechaAtencion = now()`
- `ATENDIDO` → `fechaResolucion = now()`

---

### `DELETE /api/reportes/[id]`

Elimina un reporte. **Requiere rol ADMIN.**

---

## Catálogos de ubicaciones

### `GET /api/tipos-espacio`

Lista tipos de espacio activos.

**Query params:** `includeInactive=true` para incluir inactivos.

**Respuesta:**
```json
[
  { "id": 1, "nombre": "Aula", "categoriaEvaluacion": "SALONES", "activo": true },
  { "id": 4, "nombre": "Servicio Sanitario", "categoriaEvaluacion": "SANITARIOS", "activo": true }
]
```

### `POST /api/tipos-espacio` — Requiere ADMIN
### `PATCH /api/tipos-espacio/[id]` — Requiere ADMIN

---

### `GET /api/grupos`

Lista grupos/edificios.

**Query params:** `idTipoEspacio` (filtra grupos con espacios de ese tipo) · `includeInactive=true`

**Respuesta:**
```json
[
  { "id": 1, "nombre": "Bloque_A1", "activo": true }
]
```

### `POST /api/grupos` — Requiere ADMIN
### `PATCH /api/grupos/[id]` — Requiere ADMIN

---

### `GET /api/espacios`

Lista espacios con filtros.

**Query params:** `idGrupo` · `idTipoEspacio` · `includeInactive=true`

**Respuesta:**
```json
[
  {
    "id": 1,
    "espacio": "B1-001",
    "piso": null,
    "activo": true,
    "grupo": { "id": 1, "nombre": "Bloque_A1" },
    "tipoEspacio": { "id": 1, "nombre": "Aula", "categoriaEvaluacion": "SALONES" }
  }
]
```

### `POST /api/espacios` — Requiere ADMIN
### `PATCH /api/espacios/[id]` — Requiere ADMIN

---

## Personal y áreas

### `GET /api/personal`

Lista personal disponible para asignación.

**Respuesta:**
```json
[
  { "id": 1, "nombre": "Juan Pérez", "nombreNorm": "juan perez", "rol": "TECNICO" }
]
```

### `POST /api/personal`
### `PATCH /api/personal/[id]`
### `DELETE /api/personal/[id]` — Requiere ADMIN

---

### `GET /api/areas`

Lista áreas responsables activas.

**Respuesta:**
```json
[
  { "id": 1, "nombre": "Mantenimiento", "activo": true }
]
```

### `POST /api/areas` — Requiere ADMIN
### `PATCH /api/areas/[id]` — Requiere ADMIN

---

## Usuarios

### `GET /api/usuarios` — Requiere ADMIN

Lista usuarios del sistema con su área asignada.

### `POST /api/usuarios` — Requiere ADMIN
### `PATCH /api/usuarios/[id]` — Requiere ADMIN
### `DELETE /api/usuarios/[id]` — Requiere ADMIN

---

## Estadísticas y analíticas

### `GET /api/stats`

Métricas para las tarjetas del dashboard.

**Respuesta:**
```json
{
  "total": 248,
  "pendientes": 24,
  "enProceso": 12,
  "atendidos": 212,
  "atendidosRecientes": 18
}
```

---

### `GET /api/analiticas`

Datos agregados para la sección de analíticas. Solo ADMIN.

**Query params:** `desde` (ISO datetime) · `hasta` (ISO datetime)

**Respuesta:**
```json
{
  "kpis": {
    "total": 248, "pendientes": 24, "enProceso": 12,
    "atendidos": 212, "nuevosSemana": 18, "tiempoPromedioHoras": 6
  },
  "tendencia": [{ "fecha": "2026-05-01", "total": 8 }],
  "porArea": [{ "area": "Mantenimiento", "total": 45, "atendidos": 38, "tiempoPromedioHoras": 5 }],
  "porEdificio": [{ "edificio": "Bloque_A1", "total": 22 }],
  "porTipoEspacio": [{ "tipo": "Aula", "total": 180 }]
}
```

---

## Autenticación

### `GET|POST /api/auth/[...nextauth]`

Manejado por NextAuth v5:
- `GET /api/auth/session` — sesión actual
- `POST /api/auth/signin/credentials` — inicio de sesión
- `POST /api/auth/signout` — cerrar sesión
- `GET /api/auth/csrf` — token CSRF
