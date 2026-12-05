# RONDA

> Cada encuentro tiene su historia.

RONDA es una aplicación web para organizar **intercambios de regalos privados**. La V1 está enfocada en **Amigo Secreto**: un grupo crea un intercambio, invita a sus participantes, comparte preferencias y descubre a quién le toca regalar sin que nadie más vea su asignación.

## Qué es RONDA

La idea nace de una situación cotidiana: organizar un amigo secreto debería ser divertido, no una tarea de coordinación. RONDA reúne en un solo lugar todo lo que normalmente acaba repartido entre mensajes, notas y hojas de cálculo.

El producto está pensado para grupos que se conocen y quieren organizar un intercambio sin complicaciones: familias, amigos, compañeros de trabajo o cualquier grupo que quiera celebrar un encuentro con regalos.

## Qué puedes hacer

- **Crear un intercambio** con nombre, descripción, fecha, presupuesto orientativo, reglas y estado de inscripción.
- **Invitar al grupo** con un enlace privado, revocable y con fecha de caducidad.
- **Recoger preferencias**: gustos, cosas que evitar, ideas de regalo, tallas y notas.
- **Crear una wishlist** y elegir quién puede verla: solo tú, la persona que te regala o todo el grupo.
- **Cerrar inscripciones y realizar el sorteo** cuando el grupo ya está completo.
- **Revelar tu asignación** de forma privada, sin que el organizador ni el resto del grupo puedan verla.
- **Eliminar un intercambio** cuando ya no se necesita. Se borran también sus participantes, invitaciones, preferencias, wishlists y sorteo.
- **Elegir la moneda** del presupuesto y de la wishlist. Por defecto, RONDA usa el **sol peruano (`PEN`)**.

## Cómo funciona

1. **Crea la ronda.** Define el nombre, la fecha y las reglas del intercambio.
2. **Invita a tu grupo.** Comparte el enlace privado; cada persona crea su cuenta y se une.
3. **Preparad los regalos.** Cada participante completa sus preferencias y, si quiere, su wishlist.
4. **Cierra y sortea.** El organizador cierra las inscripciones y ejecuta el sorteo cuando todos están dentro.
5. **Revela tu asignación.** Cada persona descubre a quién le regala y consulta sus preferencias y su wishlist.

## Privacidad por diseño

- Cada participante ve **solo su propia asignación**.
- El organizador **no puede consultar** las asignaciones individuales.
- Las preferencias son privadas hasta que la persona que regala revela su asignación.
- La wishlist es privada por defecto y su visibilidad la decide su dueño.
- Los enlaces de invitación caducan y pueden revocarse.
- Las sesiones usan cookies `HttpOnly`, `Secure` y `SameSite=Lax`.
- Los secretos viven solo en variables de entorno; nunca en el frontend ni en el repositorio.

## Estado del proyecto

RONDA V1 está desplegada en producción:

- **Aplicación:** https://ronda-red-eight.vercel.app
- **API:** https://ronda-pjjo.onrender.com
- **Base de datos:** PostgreSQL en Supabase

El flujo principal está implementado y verificado en local: cuentas, intercambios, invitaciones, preferencias, wishlist, sorteo, revelación y eliminación de intercambios. La API y el proxy de Vercel están operativos; `/health` y `/health/db` responden correctamente.

Pendiente de cierre:

- Aplicar la migración `0004` en producción para alinear el valor por defecto de la moneda en PostgreSQL con `PEN`.
- Revisión visual manual y verificación completa del flujo desde el dominio público.
- Eliminar el proyecto Supabase anterior cuando ya no se necesite.

## Documentación

- [`ABOUT.md`](ABOUT.md) — propósito, alcance y descripción del proyecto.
- [`docs/README.md`](docs/README.md) — índice de la documentación.
- [`docs/PRD.md`](docs/PRD.md) — producto y requisitos.
- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) — arquitectura, datos, rutas y seguridad.
- [`docs/DECISIONS.md`](docs/DECISIONS.md) — decisiones aprobadas y descartadas.
- [`docs/DESIGN_SYSTEM.md`](docs/DESIGN_SYSTEM.md) — identidad visual y accesibilidad.
- [`docs/CONTEXT.md`](docs/CONTEXT.md) — estado operativo.
- [`docs/TASK.md`](docs/TASK.md) — trabajo activo y criterios de aceptación.
- [`docs/MEMORY.md`](docs/MEMORY.md) — contexto estable del proyecto.

## Stack

- **Frontend:** React + TypeScript + Vite, Tailwind CSS, TanStack Query.
- **Backend:** Hono en Render (Node 20.12+), Better Auth + username plugin.
- **Base de datos:** PostgreSQL (Supabase) con Drizzle ORM y migraciones versionadas.
- **Workspace:** pnpm (`server/` es un package independiente).

## Requisitos

- Node.js >= 20.12
- pnpm 9 (`corepack enable` si no está disponible)
- PostgreSQL 16 (local con Docker o Supabase)

## Puesta en marcha

```bash
pnpm install
```

Copia los ejemplos de entorno y rellénalos:

```bash
cp .env.example .env
cp server/.env.example server/.env
```

Genera un secreto para `BETTER_AUTH_SECRET`:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### Base de datos local (opcional)

```bash
docker run -d --name ronda-db \
  -e POSTGRES_USER=ronda \
  -e POSTGRES_PASSWORD=ronda \
  -e POSTGRES_DB=ronda \
  -p 5433:5432 postgres:16-alpine

# En server/.env:
# DATABASE_URL=postgresql://ronda:ronda@127.0.0.1:5433/ronda

pnpm db:migrate
```

### Desarrollo

```bash
pnpm dev        # frontend en http://localhost:5173
pnpm api:dev    # API en http://localhost:3001
```

Ambos procesos deben estar en marcha: si la API no está levantada, el navegador mostrará `ERR_CONNECTION_REFUSED` al consultar `/api/auth/get-session`. No es un fallo del frontend; desaparece al iniciar `pnpm api:dev`. En producción, Render mantiene la API activa (si el plan gratuito suspende el servicio, la primera petición puede fallar hasta que despierte).

## Scripts

| Comando | Descripción |
|---|---|
| `pnpm dev` | Frontend en desarrollo |
| `pnpm build` | Build del frontend |
| `pnpm lint` / `pnpm typecheck` | Calidad del frontend |
| `pnpm api:dev` / `pnpm api:build` / `pnpm api:start` | Backend |
| `pnpm api:lint` / `pnpm api:typecheck` | Calidad del backend |
| `pnpm db:generate` | Genera una migración desde el esquema Drizzle |
| `pnpm db:migrate` | Aplica migraciones pendientes |

## Autenticación

- Registro y login con **usuario + contraseña**; el correo no es obligatorio.
- `POST /api/auth/sign-up/username` — registro (D-028).
- `POST /api/auth/sign-in/username` — login.
- `GET /api/auth/get-session` — sesión actual.
- `POST /api/auth/sign-out` — cierre de sesión.
- `GET /api/me` — ejemplo de ruta protegida.
- `GET /health` y `GET /health/db` — salud del servicio.

La recuperación de contraseña queda fuera de V1 (D-024).

## Rutas del frontend

| Ruta | Contenido |
|---|---|
| `/` | Landing pública |
| `/login` | Entrar con usuario + contraseña |
| `/register` | Crear cuenta (sin correo) |
| `/dashboard` | Panel protegido |
| `/events/new` | Crear intercambio |
| `/events/:id` | Detalle, invitaciones y sorteo (organizador) |
| `/events/:id/edit` | Editar intercambio |
| `/events/:id/preferences` | Preferencias y wishlist propias |
| `/events/:id/members/:userId/wishlist` | Wishlist `group`, propia o `assigned` para su gifter |
| `/events/:id/reveal` | Revelación privada de la asignación propia |
| `/join/:token` | Incorporarse con invitación |
| `*` | 404 |

`vercel.json` incluye el rewrite SPA y el proxy `/api/*` hacia Render.

## Estructura

```
src/                 Frontend (app, features, components, services, styles)
server/              API Hono, auth, esquema Drizzle y migraciones
docs/                Producto, arquitectura, decisiones y tarea activa
ABOUT.md             Resumen del propósito y alcance del proyecto
```

## Seguridad

- Secretos solo en variables de entorno; `.env` está ignorado.
- Cookies `HttpOnly`, `SameSite=Lax` y `Secure` en producción.
- CORS restringido por origen y rate limiting desde el MVP.
- Validación de entorno al arrancar; en producción exige HTTPS.
- El organizador no puede consultar asignaciones individuales por API, UI ni consultas directas.
- Eliminar un intercambio exige ser su organizador y confirmación explícita en la interfaz.

> **Producción:** al usar `SameSite=Lax`, frontend y API deben compartir sitio registrable (`app.dominio.com` + `api.dominio.com`) o servirse bajo el mismo origen mediante un proxy en Vercel. Ver `docs/ARCHITECTURE.md` §9.

## Despliegue en producción

La base de producción vive en Supabase. La conexión usa el pooler de sesión con `sslmode=require`; el host exacto se copia del panel de Supabase porque no se puede deducir de la región.

API (`server/`): **Web Service** de Render (no Static Site), runtime Node, región Virginia, plan gratuito.

```bash
# Build command
pnpm install --frozen-lockfile --prod=false && pnpm api:build

# Start command
pnpm api:start
```

`--prod=false` es necesario porque `NODE_ENV=production` hace que pnpm omita `devDependencies`, y el build de la API necesita `typescript` y `@types/node`.

Variables obligatorias en Render: `NODE_ENV=production`, `NODE_VERSION=22.22.0`, `PORT=10000`, `DATABASE_URL` (pooler de sesión), `BETTER_AUTH_SECRET` (nuevo, ≥32 caracteres), `BETTER_AUTH_URL=https://ronda-red-eight.vercel.app` y `CORS_ORIGIN=https://ronda-red-eight.vercel.app`. Health check: `/health`. `render.yaml` describe el servicio; los secretos se introducen en el panel, nunca en el archivo.

Frontend (Vercel): framework Vite, build `pnpm build`, salida `dist`. `vercel.json` reescribe `/api/*` hacia `https://ronda-pjjo.onrender.com/api/*`, de modo que el navegador usa un único origen y las cookies `SameSite=Lax` funcionan. Por eso `VITE_API_URL` es opcional: sin ella, el build usa el origen de la página; en desarrollo apunta a `http://localhost:3001`. Si el servicio de Render usa otro nombre, actualiza el destino en `vercel.json`.

Aplicar migraciones contra la base de producción:

```bash
pnpm db:migrate
```

Antes de publicar, rota la contraseña de la base si se compartió por un canal inseguro y actualiza `server/.env` y las variables de Render. Ver `docs/TASK.md` para el estado y los pasos pendientes.

> En este repositorio `server/.env` apunta hoy a la base de producción: `pnpm api:dev` escribe en ella. Para pruebas que creen o borren datos, usa un proyecto aparte.
