# TASK.md — Tarea activa

## Tarea
Fase 1 — Fundaciones: backend Hono + Supabase PostgreSQL, esquema Better Auth con Drizzle, autenticación username/password sin email, y base del frontend (cliente API, cliente de auth y componentes UI).

## Estado
**COMPLETADA en local (2026-12-01).** Pendiente de validación contra el proyecto real de Supabase y de despliegue en Render (Fase 7).

## Objetivo
Dejar una base ejecutable y verificada sobre la que construir landing, dashboard e intercambios, sin secretos en el repo y sin debilitar las decisiones D-008, D-022, D-023, D-024, D-026 y D-027.

## Entregado
- `server/` como package pnpm: Hono, CORS restringido, security headers, body limit, `/health`, `/health/db`, `/api/auth/*`, `/api/me`.
- Validación de entorno al arrancar (`server/src/env.ts`) con comprobaciones extra en producción (HTTPS, secreto no placeholder).
- Cliente PostgreSQL (`postgres`) + Drizzle ORM y esquema Better Auth (`user`, `session`, `account`, `verification`), con `email` nullable.
- Migración versionada `server/migrations/0000_*.sql` generada con drizzle-kit.
- Better Auth + username plugin, cookies `HttpOnly`/`SameSite=Lax`/`Secure` en producción, rate limiting en memoria y sesión de 30 días.
- Endpoint `POST /api/auth/sign-up/username` (D-028) para registro sin email, reutilizando el hash, la vinculación de cuenta y la sesión de Better Auth.
- Frontend: `src/lib/env.ts`, `src/services/api.ts`, `src/features/auth/*`, `src/components/ui/*` y `HomePlaceholder` con registro/login/logout reales.
- Script de humo `server/scripts/smoke-auth.mjs` (`pnpm api:smoke`).

## Verificación ejecutada
- `pnpm api:typecheck`, `pnpm api:lint`, `pnpm api:build`: verdes.
- `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm build`: verdes.
- PostgreSQL 16 en Docker, `pnpm db:migrate`: aplicada.
- `pnpm api:smoke` contra API + DB reales: registro, cookie de sesión, `/api/me`, logout, login, duplicado 422 y contraseña incorrecta 401.

## Criterios de aceptación
- [x] El backend arranca y responde `/health`.
- [x] La migración crea el esquema de auth sin errores.
- [x] Registro y login por username funcionan sin email.
- [x] La sesión persiste en cookie y se revoca al cerrar sesión.
- [x] Frontend compila, pasa lint/tests y muestra estados de carga/error/éxito.
- [x] Sin secretos en el repositorio; `.env` ignorado y `.env.example` con placeholders.

## Pendiente de terceros
- Crear proyecto Supabase y facilitar `DATABASE_URL` (pooler, `sslmode=require`).
- Definir `BETTER_AUTH_SECRET` de producción y los orígenes exactos de Vercel.
- Aprobar/confirmar D-028 (registro sin email sobre Better Auth) al revisar el cambio.
- Decidir despliegue para `SameSite=Lax`: subdominios del mismo dominio o proxy same-origin en Vercel (ver ARCHITECTURE §9).

## Siguiente tarea recomendada
Fase 2 — Landing y dashboard: sustituir el placeholder por la landing pública, rutas protegidas y primer dashboard vacío, manteniendo el flujo de auth ya probado.

## Fuera de alcance
Invitaciones, intercambios, preferencias, wishlist, sorteo, revelación, 3D y despliegue (fases 3–7).
