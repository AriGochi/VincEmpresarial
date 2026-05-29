# Guía de Inicio

## Requisitos previos

- Node.js 20+
- Docker y Docker Compose
- npm

## Instalación

```bash
# Clonar o acceder al directorio del proyecto
cd gimi

# Instalar dependencias
npm install

# Regenerar el cliente Prisma
npm run db:generate
```

## Variables de entorno

```bash
cp .env.example .env
```

Editar `.env`:

```env
# Desarrollo local contra MySQL del compose (puerto 3307 expuesto al host)
DATABASE_URL="mysql://gimi:gimi@localhost:3307/gimi"

# NextAuth v5 — generar con: openssl rand -base64 32
AUTH_SECRET="tu-clave-secreta-aqui"
```

> Para Docker, `DATABASE_URL` la gestiona automáticamente `docker-compose.yml` (`mysql://gimi:gimi@db:3306/gimi`). No es necesario definirla en `.env` para ese caso.

## Configuración de la base de datos

```bash
# 1. Levantar MySQL con Docker
docker compose up -d

# 2. Verificar que el contenedor esté corriendo
docker compose ps

# 3. Aplicar el schema
npm run db:push

# 4. Cargar datos de prueba
npm run db:seed
```

### Usuarios del seed

| Email | Contraseña | Rol |
|---|---|---|
| `admin@gimi.local` | `admin123` | ADMIN |
| `staff@gimi.local` | `staff123` | STAFF |
| `tecnico@gimi.local` | `tecnico123` | TECNICO |

## Iniciar servidor de desarrollo

```bash
npm run dev
```

`http://localhost:3000` → redirige a `/dashboard`.

## Scripts disponibles

| Comando | Descripción |
|---|---|
| `npm run dev` | Servidor de desarrollo en `localhost:3000` |
| `npm run build` | Build de producción |
| `npm run start` | Servidor de producción (requiere build previo) |
| `npm run lint` | Ejecutar ESLint |
| `npm run db:push` | Sincronizar schema Prisma con la BD |
| `npm run db:generate` | Regenerar el cliente Prisma |
| `npm run db:seed` | Cargar datos de prueba |
| `npm run db:studio` | Abrir Prisma Studio (GUI visual) |

## Docker Compose

El `docker-compose.yml` levanta dos servicios:

| Servicio | Imagen | Puerto host | Descripción |
|---|---|---|---|
| `db` | mysql:8 | 3307 | Base de datos MySQL |
| `app` | Dockerfile multi-stage | 3000 | Aplicación Next.js (standalone) |

El servicio `app` espera a que `db` pase el healthcheck antes de iniciar.

```bash
# Levantar ambos servicios
docker compose up -d

# Solo la base de datos (para desarrollo local)
docker compose up -d db

# Ver logs
docker compose logs -f app

# Detener
docker compose down

# Detener y borrar volúmenes (borra la BD)
docker compose down -v
```

## Regenerar el cliente Prisma

Después de modificar `prisma/schema.prisma`:

```bash
npm run db:push        # Aplica cambios a la BD
npm run db:generate    # Regenera tipos TypeScript
```

El cliente se genera en `src/generated/prisma/`. No editar manualmente.

## Despliegue con Docker (producción)

```bash
# Build completo
docker compose up -d --build

# Ejecutar seed en el contenedor app
docker compose exec app node -e "require('./node_modules/.bin/tsx') prisma/seed.ts"
```

El Dockerfile usa `output: standalone` de Next.js para una imagen mínima. El cliente Prisma generado en `src/generated/prisma/` se copia explícitamente al runner.
