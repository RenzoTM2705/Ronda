# TASK.md — Tarea activa

## Tarea
Fase 5 — Sorteo seguro: cierre de inscripciones, asignaciones atómicas y privacidad del organizador y de los participantes.

## Estado
**COMPLETADA en local (2026-12-01), pendiente de revisión visual.** Sobre Fase 4 cerrada. Implementa D-015, D-016 y D-019.

## Rama sugerida
`fase-5/sorteo-seguro` (desde `develop`).

## Entregado (backend)
- Esquema Drizzle + migración `server/migrations/0003_moaning_daimon_hellstrom.sql`, aplicada a **Supabase RondaDB**:
  - `draws` — un sorteo por intento, `id` como clave de idempotencia, `participant_count`, `algorithm_version`, `superseded_at`.
  - `gift_assignments` — `giver_id`, `recipient_id`, `revealed_at`; CHECK contra autoasignación; `UNIQUE(draw_id, giver_id)` y `UNIQUE(draw_id, recipient_id)`.
  - Índice parcial que garantiza **un solo sorteo activo por intercambio**.
  - RLS activada en `draws` y `gift_assignments` sin políticas: el acceso directo con `anon`/`authenticated` no devuelve filas.
- Función SQL `ronda_perform_draw(event_id, organizer_id, draw_id)` con `SECURITY DEFINER` y `search_path` fijo:
  - Verifica organizador y estado (`closed|drawn`).
  - Serializa el sorteo con `SELECT ... FOR UPDATE` sobre el evento.
  - Exige al menos dos participantes.
  - Genera una permutación aleatoria sin autoasignaciones; fallback determinista por desplazamiento cíclico.
  - Persiste sorteo y asignaciones en una sola transacción; actualiza el evento a `drawn`.
  - Re-sorteo: marca el anterior como `superseded` solo si no hay ninguna revelación; después de la primera revelación falla.
  - Idempotencia: repetir el mismo `draw_id` devuelve el sorteo existente sin crear otro.
  - `REVOKE` de ejecución para `PUBLIC`, `anon` y `authenticated`: no es invocable por PostgREST.
- Endpoints (todos con `requireAuth`):
  - `POST /api/events/:id/close` — cierra inscripciones; idempotente; solo organizador.
  - `POST /api/events/:id/draw` — ejecuta el sorteo con `drawId` opcional; solo organizador; devuelve **solo metadatos**.
  - `GET /api/events/:id/draw` — resumen del sorteo activo; solo organizador.
- El detalle del intercambio incluye `draw` solo para el organizador (`id`, `participantCount`, `createdAt`, `revealedCount`, `canRedraw`) y **nunca** asignaciones, `giverId` ni `recipientId`.
- Los participantes no reciben resumen del sorteo ni pueden cerrar o sortear (`403`); sin sesión `401`.
- Al cerrar inscripciones, el enlace de invitación deja de permitir incorporaciones (`403`).

## Entregado (frontend)
- `DrawPanel` en el detalle del intercambio, solo para el organizador:
  - Cerrar inscripciones con confirmación y estado idempotente.
  - Realizar sorteo con confirmación y clave de idempotencia generada en el cliente.
  - Repetir sorteo solo mientras no haya revelaciones.
  - Mensajes claros de que el organizador no puede ver asignaciones.
  - Estados de carga, error, aviso y deshabilitado si hay menos de dos participantes.
- El detalle del participante explica que, tras el sorteo, su asignación se revelará en la siguiente fase y solo él podrá verla.

## Verificación ejecutada
- `pnpm typecheck`, `pnpm lint`, `pnpm api:typecheck`, `pnpm api:lint`: verdes.
- `pnpm test`: **13 tests** verdes.
- `pnpm build`, `pnpm api:build`: verdes (avisos no bloqueantes de zod/Rollup y chunk > 500 kB).
- `pnpm db:migrate` contra Supabase RondaDB: `0003` aplicada.
- `server/scripts/smoke-draw.mjs` contra API + Supabase: **Smoke draw OK**:
  - Sorteo antes de cerrar `409`; cierre por participante/ajeno `403`; anónimo `401`.
  - Cierre idempotente; incorporación tardía `403`.
  - Primer sorteo `201`, 4 participantes y cero revelaciones.
  - El detalle no contiene `giverId`, `recipientId` ni `gift_assignments`.
  - Participante sin resumen (`403`) y sin `draw` en el detalle.
  - Repetición con el mismo `drawId` idempotente; re-sorteo crea un sorteo nuevo.
  - Verificación directa en base de datos: 4 orígenes, 4 destinos, 0 autoasignaciones.
  - Re-sorteo tras revelación `409`; filas de prueba eliminadas.
- `server/scripts/smoke-events.mjs`: **Smoke events OK** (regresión Fase 3).
- `server/scripts/smoke-preferences.mjs`: **Smoke preferences OK** (regresión Fase 4).
- No hay secretos en archivos versionados.

## Criterios de aceptación (gate Fase 5)
- [x] Cierre manual de inscripciones y bloqueo de nuevas incorporaciones.
- [x] Sorteo calculado y persistido en servidor, sin autoasignaciones.
- [x] Persistencia atómica y protección ante doble ejecución.
- [x] El organizador no puede obtener asignaciones por API ni por respuesta del sorteo.
- [x] Un participante no puede consultar el resumen ni las asignaciones.
- [x] Re-sorteo permitido antes de revelación y bloqueado después.
- [x] RLS y `REVOKE` como defensa en profundidad ante acceso directo.
- [ ] Prueba visual en navegador organizador + participante (pendiente).

## Pendiente
- Revisión visual del panel de sorteo en navegador.
- Fase 6: revelación propia (`GET` de la asignación del usuario autenticado), visibilidad `assigned` efectiva para el gifter y lectura de preferencias/wishlist del destinatario solo desde esa ruta.
- P-002 (enlace de acceso a cuenta condicionado D-021); producción (Fase 7).

## Siguiente tarea recomendada
Fase 6 — Revelación y pulido: endpoint de asignación propia, revelación 2D/3D con fallback, `assigned` efectivo y gate de rendimiento móvil. Rama `fase-6/revelacion`.
