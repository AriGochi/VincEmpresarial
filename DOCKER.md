# Despliegue con Docker

Cumple §15 del Entregable ("Uso de Contenedores y Despliegue"). Dos servicios en
`docker-compose.yml`:

| Servicio | Imagen | Puerto host | Rol |
|---|---|---|---|
| `db`  | `mysql:8`        | `3307 → 3306` | Base de datos |
| `app` | build `Dockerfile` | `3000 → 3000` | App Next.js (output standalone) |

## 1. Configurar entorno

```bash
cp .env.example .env
# editar .env: generar AUTH_SECRET con `openssl rand -base64 32`
```

`docker-compose` lee `.env` automáticamente.

## 2. Levantar todo

```bash
docker compose up -d --build
```

`app` espera a que `db` pase su healthcheck antes de arrancar.

## 3. Inicializar la base de datos (primera vez)

```bash
docker compose exec app npx prisma db push   # crea las tablas
docker compose exec app npm run db:seed       # datos iniciales
```

App disponible en http://localhost:3000

## Comandos útiles

```bash
docker compose logs -f app    # logs de la app
docker compose down           # parar (conserva datos en el volumen mysqldata)
docker compose down -v        # parar y BORRAR datos
docker compose build app      # reconstruir solo la app
```

## Notas

- **Dentro de Docker** la app usa `db:3306` (red interna). **En `npm run dev`** desde
  el host usa `localhost:3307`. El `.env.example` documenta ambas.
- El `Dockerfile` es multi-stage (deps → builder → runner) y usa `output: "standalone"`
  de Next para una imagen final mínima.
- Prisma client se genera en el stage `builder` (`npx prisma generate`).
