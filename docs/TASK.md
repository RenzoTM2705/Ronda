# TASK.md — Tarea activa

## Tarea
Fase 4 — Preferencias por intercambio y wishlist integrada, con visibilidad controlada por el usuario y autorización server-side.

## Estado
**COMPLETADA en local (2026-12-01), pendiente de revisión visual.** Sobre Fase 3 cerrada. D-029 derivada de D-010, D-011 y D-017.

## Rama sugerida
`fase-4/preferencias-wishlist` (desde `develop`).

## Entregado (backend)
- Esquema Drizzle + migración `server/migrations/0002_awesome_wolf_cub.sql`, aplicada a **Supabase RondaDB**:
  - `participant_preferences` — preferencias por intercambio y usuario, `UNIQUE(event_id, user_id)`.
  - `wishlists` — una wishlist por intercambio y usuario, `UNIQUE(event_id, user_id)`, `visibility` (`private|assigned|group`, por defecto `private`), CHECK en base de datos.
  - `wishlist_items` — título, URL http(s), precio en céntimos, notas y orden; CHECK de precio y longitud.
- Endpoints (todos con `requireAuth` y comprobación de membresía server-side):
  - `GET /api/events/:id/preferences` — preferencias propias.
  - `PUT /api/events/:id/preferences` — crear/actualizar preferencias propias.
  - `GET /api/events/:id/wishlist` — wishlist propia (se crea vacía si no existe).
  - `PUT /api/events/:id/wishlist` — cambiar visibilidad propia.
  - `POST /api/events/:id/wishlist/items` — añadir elemento.
  - `PATCH /api/events/:id/wishlist/items/:itemId` — editar elemento propio.
  - `DELETE /api/events/:id/wishlist/items/:itemId` — eliminar elemento propio.
  - `GET /api/events/:id/members/:userId/wishlist` — leer wishlist ajena solo si es `group` (o el propio dueño).
- Validación Zod: límites de texto, URL solo `http(s)`, precio no negativo, visibilidad cerrada, UUIDs.
- Un participante no puede editar ni borrar elementos de otra persona (`404`); un ajeno al intercambio recibe `403`; sin sesión `401`.
- `assigned` queda guardado pero solo será efectivo cuando existan asignaciones (Fase 5).
- El detalle del intercambio expone `wishlistGroupVisible` por participante (solo el booleano, no el contenido).

## Entregado (frontend)
- Rutas `/events/:id/preferences` y `/events/:id/members/:userId/wishlist` bajo `RequireAuth`.
- `PreferencesPage`, `PreferencesForm`, `WishlistPanel`, `MemberWishlistPage`.
- Preferencias: gustos, cosas a evitar, ideas, tallas/datos opcionales y notas; estados de guardado, error y éxito.
- Wishlist: crear, editar y eliminar elementos; precio orientativo; enlaces externos con `rel="noreferrer noopener"`; visibilidad `private` por defecto.
- Detalle del intercambio: acceso a “Mis preferencias” y enlace “Wishlist” para miembros que la comparten con el grupo.
- Página de wishlist ajena con mensaje claro si es privada, asignada o no accesible.

## Verificación ejecutada
- `pnpm typecheck`, `pnpm lint`, `pnpm api:typecheck`, `pnpm api:lint`: verdes.
- `pnpm test`: **13 tests** verdes.
- `pnpm build`, `pnpm api:build`: verdes (aviso no bloqueante de chunk > 500 kB y comentarios `@__PURE__` de zod).
- `pnpm db:migrate` contra Supabase RondaDB: `0002` aplicada.
- `server/scripts/smoke-preferences.mjs` contra API + Supabase: **Smoke preferences OK** — preferencias propias, actualización, ajenos `403`, anónimo `401`, texto excesivo `400`, wishlist privada por defecto, visibilidad `group`/`assigned`/`private`, lectura por grupo, edición/borrado ajenos `404`, URL y precio inválidos `400`, borrado y repetición `404`.
- `server/scripts/smoke-events.mjs` (Fase 3) sigue verde.
- No hay secretos en archivos versionados.

## Criterios de aceptación (gate Fase 4)
- [x] Preferencias por intercambio, editables solo por su dueño.
- [x] Wishlist con crear, editar y eliminar.
- [x] Visibilidad controlada por el usuario; privada por defecto.
- [x] Autorización server-side y pruebas negativas de acceso.
- [x] Validación de datos y límites de caracteres.
- [ ] Prueba visual en navegador organizador + participante (pendiente).

## Pendiente
- Revisión visual de preferencias y wishlist en navegador.
- Fase 5: cierre de inscripciones, sorteo atómico, `draws`/`gift_assignments`, visibilidad `assigned` efectiva y lectura de preferencias por el gifter.
- P-002 (enlace de acceso a cuenta condicionado D-021); producción (Fase 7).

## Siguiente tarea recomendada
Fase 5 — Sorteo seguro: `closed`, `drawn`, asignaciones atómicas y privacidad del organizador. Rama `fase-5/sorteo-seguro`.
