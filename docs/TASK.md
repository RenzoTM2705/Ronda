# TASK.md — Tarea activa

## Tarea
Revelación de la asignación propia: cada participante descubre únicamente a quién regala, con sus preferencias y su wishlist compartida.

## Estado
**COMPLETADA en local (2026-12-01), pendiente de revisión visual.** Implementa D-016, D-018, D-019 y D-029.

## Rama sugerida
`fase-6/revelacion` (desde `develop`).

## Entregado (backend)
- `POST /api/events/:id/reveal`:
  - Exige sesión y membresía en el intercambio.
  - Solo devuelve la asignación donde el usuario autenticado es `giver_id` en el sorteo activo.
  - Marca `revealed_at` únicamente en esa fila, de forma idempotente.
  - Devuelve el nombre y username del destinatario, sus preferencias y la wishlist que haya compartido.
  - Nunca devuelve `giver_id`, `recipient_id` de terceros, correo ni otras asignaciones.
  - Antes del sorteo responde `409`; sin asignación responde `403`; sin sesión `401`.
- La wishlist con visibilidad `assigned` ya es legible por la persona que regala:
  - `GET /api/events/:id/members/:userId/wishlist` comprueba la asignación activa.
  - Cualquier otro miembro recibe `403`; la visibilidad `private` sigue cerrada.
- La primera revelación bloquea el re-sorteo (D-016); `revealedCount` y `canRedraw` se reflejan en el resumen del organizador.
- Sin migración nueva: `gift_assignments.revealed_at` ya existe en `0003`.

## Entregado (frontend)
- Ruta protegida `/events/:id/reveal`.
- `RevealPage`:
  - Tarjeta sellada con llamada a la acción para descubrir la asignación.
  - Revelación animada con CSS y `motion`, respetando `prefers-reduced-motion`.
  - Muestra destinatario, presupuesto orientativo, preferencias y wishlist compartida.
  - Estado claro si el sorteo no se ha realizado, si no hay asignación o si falla la red.
  - Foco en el título tras revelar y enlaces externos con `rel="noreferrer noopener"`.
- `EventDetailPage` muestra «Ver mi asignación» a cualquier miembro cuando el intercambio está en `drawn`.
- Sin dependencias nuevas.

## Verificación ejecutada
- `pnpm typecheck`, `pnpm lint`, `pnpm api:typecheck`, `pnpm api:lint`: verdes.
- `pnpm build`, `pnpm api:build`: verdes (avisos no bloqueantes de zod/Rollup y tamaño de chunk).
- Verificación funcional contra API + Supabase RondaDB:
  - Revelación antes del sorteo `409`; anónimo `401`; ajeno al intercambio `403`.
  - Cada gifter obtiene su propio destinatario y sus preferencias correctas.
  - La wishlist `assigned` se lee solo por su gifter; otro miembro recibe `403`.
  - La wishlist `private` no expone elementos.
  - Segunda revelación idempotente con el mismo `revealedAt`.
  - `revealedCount` pasa a 1, `canRedraw` a `false` y el re-sorteo responde `409`.
  - Los payloads no contienen `giverId` ni correo.
  - Datos de prueba eliminados al terminar.

## Criterios de aceptación
- [x] Cada participante solo puede revelar su propia asignación.
- [x] El organizador no obtiene asignaciones ajenas.
- [x] Preferencias y wishlist `assigned` visibles solo para el gifter.
- [x] Revelación idempotente y bloqueo de re-sorteo tras la primera revelación.
- [x] Estados de carga, error, vacío y reduced motion.
- [ ] Revisión visual en navegador y móvil.

## Pendiente
- Revisión visual de la revelación en navegador y móvil.
- Despliegue en producción: Render, Vercel, HTTPS, CSP, backups y variables de entorno. Requiere aprobación explícita.
