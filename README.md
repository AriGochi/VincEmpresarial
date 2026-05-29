# GIMI — Gestión Integral de Mantenimiento Institucional

GIMI es una plataforma web que digitaliza el proceso de atención de incidencias de
mantenimiento dentro de una institución educativa. Permite que el personal levante
reportes sobre los distintos espacios (salones, sanitarios, laboratorios y áreas
comunes), que el área administrativa les dé seguimiento y que la dirección consulte
indicadores de desempeño.

## Tecnologías utilizadas

El proyecto está construido sobre Next.js 16 con el App Router y React 19. La
persistencia se resuelve con Prisma 6 conectado a una base de datos MySQL 8. La
autenticación corre sobre NextAuth v5 con manejo de roles (STAFF, ADMIN y TECNICO).
En la capa visual se emplea Tailwind CSS 4 junto con componentes basados en Radix,
mientras que el estado de los formularios se administra con Zustand, React Hook Form
y validaciones con Zod. Las gráficas se generan con Recharts y la exportación de datos
con xlsx.

## Organización por módulos

1. **Registro de incidencias** (`/reportes`) — captura del reporte, clasificación por
   tipo de ubicación, comentarios y evaluación.
2. **Seguimiento administrativo** (`/reportes/:id`) — control de estados, asignación de
   responsables y registro de la atención en bitácora.
3. **Inventario de espacios** (`/edificios`) — administración de edificios, espacios y
   sus categorías.
4. **Gestión de personal** (`/personal`) — alta y administración de usuarios.
5. **Tablero analítico** (`/analiticas`) — KPIs, métricas por edificio y tiempo
   promedio de resolución.

## Instalación en entorno local

1. Copiar `.env.example` a `.env` y configurar `AUTH_SECRET` y `DATABASE_URL`.
2. Instalar dependencias con `npm install`.
3. Generar el esquema con `npm run db:push` y poblarlo con `npm run db:seed`.
4. Iniciar el servidor de desarrollo con `npm run dev` (http://localhost:3000).

## Despliegue con contenedores

La aplicación y su base de datos se ejecutan mediante Docker Compose. El procedimiento
completo está documentado en [DOCKER.md](./DOCKER.md).

## Usuarios de demostración

| Rol | Correo | Contraseña |
|-----|--------|-----------|
| Administrador | admin@gimi.local | admin123 |
| Personal | staff@gimi.local | staff123 |
| Técnico | tecnico@gimi.local | tecnico123 |
