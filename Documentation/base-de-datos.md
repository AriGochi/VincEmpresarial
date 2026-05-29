# Base de Datos

## Motor

MySQL 8 vía Prisma 6. El cliente se genera en `src/generated/prisma/`.

## Diagrama de relaciones

```
TipoEspacio ──┐
              ▼
Grupo ───► Espacio ──────────────────────► Reporte ◄── User
                                               │
Area ──────────────────────────────────────────┤
                                               │
Personal ──────────────────────────────────────┤
                                               │
                                           LogAccion

User ─── Account (NextAuth)
User ─── Session (NextAuth)
```

## Modelos

### User

| Campo | Tipo | Descripción |
|---|---|---|
| `id` | String (cuid) | PK |
| `name` | String? | Nombre del usuario |
| `email` | String (unique) | Correo electrónico |
| `emailVerified` | DateTime? | Verificación NextAuth |
| `image` | String? | URL de foto de perfil |
| `password` | String? | Hash bcrypt |
| `role` | Role | STAFF / ADMIN / TECNICO |
| `areaId` | Int? | FK → Area |
| `createdAt` | DateTime | Fecha de creación |
| `updatedAt` | DateTime | Última actualización |

### TipoEspacio

Catálogo de tipos de espacio con categoría de evaluación asociada.

| Campo | Tipo | Descripción |
|---|---|---|
| `id` | Int (autoincrement) | PK |
| `nombre` | String (100) | Nombre del tipo |
| `categoriaEvaluacion` | CategoriaEvaluacion | SALONES / SANITARIOS / AREAS_COMUNES |
| `activo` | Boolean | Si aparece en el formulario de reporte |

**Datos del seed:**

| Nombre | Categoría |
|---|---|
| Aula | SALONES |
| Laboratorio | SALONES |
| Taller | SALONES |
| Servicio Sanitario | SANITARIOS |
| Área Administrativa | AREAS_COMUNES |
| Área Común | AREAS_COMUNES |

### Grupo

Edificios o agrupaciones de espacios.

| Campo | Tipo | Descripción |
|---|---|---|
| `id` | Int (autoincrement) | PK |
| `nombre` | String (100) | Nombre del edificio/grupo |
| `activo` | Boolean | Visibilidad en el sistema |

### Espacio

Espacio específico dentro de un grupo.

| Campo | Tipo | Descripción |
|---|---|---|
| `id` | Int (autoincrement) | PK |
| `espacio` | String (150) | Nombre del espacio |
| `piso` | String? (50) | Piso (opcional) |
| `activo` | Boolean | Visibilidad en el sistema |
| `idGrupo` | Int (FK) | Referencia a Grupo |
| `idTipoEspacio` | Int (FK) | Referencia a TipoEspacio |

### Personal

Técnicos y responsables asignables a reportes.

| Campo | Tipo | Descripción |
|---|---|---|
| `id` | Int (autoincrement) | PK |
| `nombre` | String (100) | Nombre completo |
| `nombreNorm` | String (unique) | Nombre normalizado para búsqueda |
| `rol` | Role? | Rol del personal |
| `areaId` | Int? | FK → Area |
| `createdAt` | DateTime | Fecha de creación |

### Area

Unidades organizacionales responsables de atender reportes.

| Campo | Tipo | Descripción |
|---|---|---|
| `id` | Int (autoincrement) | PK |
| `nombre` | String (unique, 100) | Nombre del área |
| `activo` | Boolean | Activo/inactivo |

### Reporte

Entidad central del sistema.

| Campo | Tipo | Descripción |
|---|---|---|
| `id` | Int (autoincrement) | PK |
| `fechaCreacion` | DateTime | Timestamp automático |
| `fechaInspeccion` | DateTime | Fecha elegida en el formulario |
| `nombreSolicitante` | String (50) | Quien reporta |
| `tipoUbicacion` | String (50) | Nombre del TipoEspacio seleccionado |
| `idEspacio` | Int (FK) | Referencia a Espacio |
| `descripcion` | String? (500) | Comentarios del solicitante |
| `estado` | EstadoReporte | PENDIENTE / EN_PROCESO / ATENDIDO |
| `areaResponsable` | String? (50) | Área asignada |
| `observaciones` | String? (500) | Notas técnicas |
| `fechaAtencion` | DateTime? | Inicio de atención |
| `fechaResolucion` | DateTime? | Resolución del reporte |
| `evaluacion` | Json? | Criterios por categoría (ver abajo) |
| `isDraft` | Boolean | `true` si es borrador sin enviar |
| `creadoPorId` | String? (FK) | Referencia a User |
| `personalResponsableId` | Int? (FK) | Referencia a Personal |

**Enum EstadoReporte:**
```
PENDIENTE   → Recién creado
EN_PROCESO  → Atención iniciada
ATENDIDO    → Resuelto
```

**Estructura del campo `evaluacion` (Json dinámico por categoría):**

```typescript
// CategoriaEvaluacion = SALONES
{
  limpieza: 0|1|2|3,       // 0=sin evaluar, 1=Bien, 2=Regular, 3=Mal
  mobiliario: 0|1|2|3,
  pantalla: 0|1|2|3,
  pizarron: 0|1|2|3,
  bote_basura: 0|1|2|3,
  nivel_uso_bote: 1|2|3|4|5   // nivel de llenado
}

// CategoriaEvaluacion = SANITARIOS
{
  limpieza_general: 0|1|2|3,
  estado_sanitarios: 0|1|2|3,
  papel_higienico: 0|1|2|3,
  jabon: 0|1|2|3,
  toallas_papel: 0|1|2|3,
  botes_basura: 0|1|2|3,
  funcionamiento_llaves: number   // cantidad en mal estado
}

// CategoriaEvaluacion = AREAS_COMUNES
{
  limpieza_general: 0|1|2|3,
  estado_jardineria: 0|1|2|3,
  mobiliario_exterior: 0|1|2|3,
  botes_basura: 0|1|2|3,
  iluminacion: 0|1|2|3,
  accesibilidad: 0|1|2|3
}
```

**Índices:**
```prisma
@@index([estado])
@@index([tipoUbicacion])
@@index([fechaCreacion])
```

### LogAccion

Bitácora de auditoría de acciones sobre reportes.

| Campo | Tipo | Descripción |
|---|---|---|
| `id` | Int (autoincrement) | PK |
| `createdAt` | DateTime | Timestamp |
| `usuarioLogin` | String (200) | Email del usuario autenticado |
| `usuarioReal` | String? (100) | Nombre real (para cuentas compartidas) |
| `accion` | String (200) | Descripción de la acción |
| `detalle` | String? (500) | Información adicional |
| `ip` | String? (45) | IP del cliente |
| `dispositivo` | String? (200) | User-agent |
| `areaId` | Int? | FK → Area |
| `reporteId` | Int? | FK → Reporte |

### Account, Session, VerificationToken

Modelos requeridos por el adaptador Prisma de NextAuth v5. No se usan directamente en la aplicación.

---

## Transiciones de estado

```
PENDIENTE ──► EN_PROCESO ──► ATENDIDO
```

Al pasar a `EN_PROCESO` → `fechaAtencion = now()`
Al pasar a `ATENDIDO` → `fechaResolucion = now()`

---

## Schema Prisma (actual)

```prisma
generator client {
  provider = "prisma-client"
  output   = "../src/generated/prisma"
}

datasource db {
  provider = "mysql"
  url      = env("DATABASE_URL")
}

enum CategoriaEvaluacion { SALONES SANITARIOS AREAS_COMUNES }
enum Role                { STAFF ADMIN TECNICO }
enum EstadoReporte       { PENDIENTE EN_PROCESO ATENDIDO }

model User {
  id            String    @id @default(cuid())
  name          String?
  email         String    @unique
  emailVerified DateTime?
  image         String?
  password      String?
  role          Role      @default(STAFF)
  areaId        Int?
  area          Area?     @relation(fields: [areaId], references: [id])
  accounts      Account[]
  sessions      Session[]
  reportes      Reporte[]
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt
}

model TipoEspacio {
  id                  Int                 @id @default(autoincrement())
  nombre              String              @db.VarChar(100)
  categoriaEvaluacion CategoriaEvaluacion
  activo              Boolean             @default(true)
  espacios            Espacio[]
}

model Grupo {
  id       Int       @id @default(autoincrement())
  nombre   String    @db.VarChar(100)
  activo   Boolean   @default(true)
  espacios Espacio[]
}

model Espacio {
  id            Int         @id @default(autoincrement())
  espacio       String      @db.VarChar(150)
  piso          String?     @db.VarChar(50)
  activo        Boolean     @default(true)
  idGrupo       Int
  idTipoEspacio Int
  grupo         Grupo       @relation(fields: [idGrupo], references: [id])
  tipoEspacio   TipoEspacio @relation(fields: [idTipoEspacio], references: [id])
  reportes      Reporte[]
}

model Personal {
  id                Int       @id @default(autoincrement())
  nombre            String    @db.VarChar(100)
  nombreNorm        String    @unique @db.VarChar(100)
  createdAt         DateTime  @default(now())
  areaId            Int?
  area              Area?     @relation(fields: [areaId], references: [id])
  rol               Role?
  reportesAsignados Reporte[] @relation("ReportePersonalResponsable")
}

model Reporte {
  id                    Int           @id @default(autoincrement())
  fechaCreacion         DateTime      @default(now())
  fechaInspeccion       DateTime
  nombreSolicitante     String        @db.VarChar(50)
  tipoUbicacion         String        @db.VarChar(50)
  idEspacio             Int
  descripcion           String?       @db.VarChar(500)
  estado                EstadoReporte @default(PENDIENTE)
  areaResponsable       String?       @db.VarChar(50)
  observaciones         String?       @db.VarChar(500)
  fechaAtencion         DateTime?
  fechaResolucion       DateTime?
  evaluacion            Json?
  isDraft               Boolean       @default(false)
  espacio               Espacio       @relation(fields: [idEspacio], references: [id])
  creadoPor             User?         @relation(fields: [creadoPorId], references: [id])
  creadoPorId           String?
  personalResponsable   Personal?     @relation("ReportePersonalResponsable", fields: [personalResponsableId], references: [id])
  personalResponsableId Int?
  logAcciones           LogAccion[]

  @@index([estado])
  @@index([tipoUbicacion])
  @@index([fechaCreacion])
}

model Area {
  id          Int         @id @default(autoincrement())
  nombre      String      @unique @db.VarChar(100)
  activo      Boolean     @default(true)
  usuarios    User[]
  personal    Personal[]
  logAcciones LogAccion[]
}

model LogAccion {
  id           Int      @id @default(autoincrement())
  createdAt    DateTime @default(now())
  usuarioLogin String   @db.VarChar(200)
  usuarioReal  String?  @db.VarChar(100)
  accion       String   @db.VarChar(200)
  detalle      String?  @db.VarChar(500)
  ip           String?  @db.VarChar(45)
  dispositivo  String?  @db.VarChar(200)
  areaId       Int?
  area         Area?    @relation(fields: [areaId], references: [id])
  reporteId    Int?
  reporte      Reporte? @relation(fields: [reporteId], references: [id])
}
```

---

## Comandos de base de datos

```bash
# Aplicar schema sin migraciones (desarrollo)
npm run db:push

# Regenerar el cliente Prisma
npm run db:generate

# Abrir Prisma Studio (GUI visual)
npm run db:studio

# Ejecutar seed
npm run db:seed

# Conectar directamente con MySQL
docker exec -it <nombre-contenedor-db> mysql -u gimi -p gimi
```
