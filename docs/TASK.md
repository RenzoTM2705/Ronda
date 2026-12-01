# TASK.md — Tarea activa

## Tarea
Fase 3 — Intercambios e invitaciones: crear/editar intercambio, generar/compartir/revocar enlace de invitación, incorporación de participantes y estados de inscripción, con autorización server-side.

## Estado
**COMPLETADA en local (2026-12-01), pendiente de revisión visual.** D-028 **APROBADA**. Sobre Fase 2 cerrada.

## Rama sugerida
`fase-3/intercambios-invitaciones` (desde `develop`).

## Entregado (backend)
- Esquema Drizzle + migración `server/migrations/0001_*.sql`, aplicada a **Supabase RondaDB**:
  - `events` (`draft|open|closed|drawn|completed|cancelled`, nombre, descripción, fecha, presupuesto en céntimos, moneda, reglas, organizador).
  - `event_participants` (`organizer|participant`, `UNIQUE(event_id, user_id)`).
  - `event_invitations` (token **hash SHA-256**, `expires_at`, `revoked_at`, `created_by`).
- `POST /api/events`, `GET /api/events`, `GET /api/events/:id`, `PATCH /api/events/:id`.
- `POST /api/events/:id/invitations`, `GET /api/events/:id/invitations`, `DELETE /api/events/:id/invitations/:invitationId`.
- `GET /api/join/:token`, `POST /api/join/:token`.
- `requireAuth`, `ApiError`, validación Zod, UUIDs, `onConflictDoNothing`, transacción al crear.
- Autorización server-side: solo organizador edita/gestiona invitaciones; solo miembros ven detalle; `401/403/404/400`.
- No se exponen tokens internos ni asignaciones; organizador añadido como participante `organizer` (D-015), no autoasignación.
- `POST /api/join/:token` solo si `status = 'open'`, invitación no revocada ni caducada, sin duplicar.

## Entregado (frontend)
- Routing dinámico (`matchPath`, `useSearch`, `safeNext` contra open redirect).
- `/events/new`, `/events/:id`, `/events/:id/edit`, `/join/:token`.
- `CreateEventPage`, `EventForm`, `EditEventPage`, `EventDetailPage`, `JoinPage`, `InvitationPanel`.
- `DashboardPage` real: lista, empty, error/retry, contador, crear.
- `RequireAuth` preserva `?next=`; `/join` redirige al login con `next`.
- `Textarea`, estados de carga/error/vacío/éxito.
- Invitación: generar, copiar (`navigator.clipboard`), revocar, historial; token mostrado una vez.

## Verificación ejecutada
- `pnpm typecheck`, `pnpm lint`, `pnpm api:lint`, `pnpm test`, `pnpm build`, `pnpm api:build`: verdes (13 tests).
- `pnpm db:migrate` contra Supabase: `0001` aplicada.
- `server/scripts/smoke-events.mjs` contra API + PostgreSQL local: **Smoke events OK** — crear, listar, invitar, preview, incorporar, no duplicar, `PATCH` 403, invitaciones 403, outsider 403, anónimo 401, 404, revocar y `GET /join` 404.
- `pnpm api:smoke` (Fase 1) sigue verde.

## Criterios de aceptación (gate Fase 3)
- [x] Crear/editar intercambio.
- [x] Generar, compartir, revocar invitación.
- [x] Incorporación sin duplicar.
- [x] Estados de inscripción.
- [x] Prueba completa organizador + invitada (smoke con dos cuentas).
- [x] Autorización server-side; sin acceso para ajenos.
- [ ] Prueba visual en navegador organizador + invitado (pendiente).

## Pendiente
- Fase 4 preferencias; Fase 5 sorteo (`closed`, `drawn`, asignaciones); P-002 (invitación privada ya base; enlace de acceso a cuenta sigue condicionado D-021).
- Producción (Fase 7).

## Siguiente tarea recomendada
Fase 4 — Preferencias por intercambio + wishlist integrada, con visibilidad controlada por el usuario. Rama `fase-4/preferencias-wishlist`.
