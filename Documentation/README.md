# GIMI — Documentación del Proyecto

Sistema de gestión de reportes de instalaciones escolares.

## Índice

| Documento | Descripción |
|---|---|
| [Arquitectura](./arquitectura.md) | Estructura del proyecto, stack tecnológico y decisiones de diseño |
| [Base de Datos](./base-de-datos.md) | Modelos, relaciones y esquema Prisma |
| [API](./api.md) | Referencia de todos los endpoints REST |
| [Componentes](./componentes.md) | Catálogo de componentes React por sección |
| [Autenticación](./autenticacion.md) | Flujo de auth, roles y protección de rutas |
| [Guía de Inicio](./guia-inicio.md) | Setup local, variables de entorno y comandos |
| [Locations](./Locations.md) | Árbol completo de tipos, grupos y espacios reales |

---

## Inicio rápido

```bash
# 1. Levantar base de datos
docker compose up -d

# 2. Aplicar schema y datos de prueba
npm run db:push
npm run db:seed

# 3. Iniciar servidor de desarrollo
npm run dev
```

Abrir `http://localhost:3000` → redirige a `/dashboard`.

**Cuentas de prueba:** `admin@gimi.local` / `admin123`

---

## Páginas principales

| Ruta | Descripción | Rol requerido |
|---|---|---|
| `/login` | Inicio de sesión | Público |
| `/dashboard` | Panel principal — stats y tabla de reportes | Todos |
| `/reportes/nuevo` | Formulario de inspección | Todos |
| `/reportes/[id]` | Detalle del reporte con gestión de estado | Todos |
| `/edificios` | Gestión jerárquica de tipos, grupos y espacios | Todos (edición solo ADMIN) |
| `/personal` | Gestión de usuarios del sistema | ADMIN |
| `/analiticas` | KPIs, gráficas y tabla de eficiencia | ADMIN |
