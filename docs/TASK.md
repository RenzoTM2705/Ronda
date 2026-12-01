# TASK.md — Tarea activa

## Tarea
Fase 2 — Landing y dashboard: landing pública responsive, registro/login, dashboard vacío con datos reales, navegación cliente y estados de carga/error/vacío.

## Estado
**COMPLETADA en local (2026-12-01), pendiente de revisión visual en navegador.** Sobre Fase 1 cerrada.

## Entregado
- Router ligero sin dependencias (`src/app/router.ts`, `src/components/Link.tsx`): historia del navegador, `Link`, enfoque y scroll por ruta, `aria-current`.
- Rutas: `/` (landing), `/login`, `/register`, `/dashboard`, `*` (404). `RequireAuth` redirige a `/login`.
- `vercel.json` con rewrite SPA para Vercel.
- Landing (`src/features/landing/LandingPage.tsx`): hero, flujo en 3 pasos, privacidad, CTA, navegación responsive con menú móvil, movimiento con `prefers-reduced-motion`.
- Auth (`src/features/auth/AuthPage.tsx`): `/login` y `/register`, reutiliza `AuthPanel`, redirige al panel si ya hay sesión, redirige a `/dashboard` tras registro/login.
- Dashboard (`src/features/dashboard/DashboardPage.tsx`): saludo, datos reales de cuenta, estado vacío, logout, sin controles ficticios.
- Layout reutilizable: `SiteHeader`, `SiteFooter`, `PageLoader`, `LinkButton`, iconos.
- Título por página, skip link, foco en `main`, `aria-current`, responsive mobile-first.
- Fase 1 verificada contra **Supabase RondaDB**: `pnpm db:migrate` aplicada y `pnpm api:smoke` OK. `server/.env` (gitignored) apunta al pooler.

## Verificación ejecutada
- `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm build`: verdes (9 tests).
- `pnpm db:migrate` contra Supabase: aplicada.
- `pnpm api:smoke` contra API + Supabase: registro, sesión, logout, login, 422, 401.

## Criterios de aceptación (gate Fase 2)
- [x] Landing responsive sin overflow ni claims inventados.
- [x] Registro/login funcionales; sin correo obligatorio.
- [x] Dashboard protegido, estado vacío y datos reales.
- [x] Navegación principal y 404; estados de carga/error.
- [ ] Revisión visual en navegador en móvil, tablet y escritorio (pendiente de probar por el usuario).
- [x] Sin secretos en el repositorio; `server/.env` ignorado.

## Pendiente
- Fase 3 — crear intercambios. La creación no tiene botón activo aún (se marca «próximamente»).
- D-028 pendiente de confirmación del propietario.
- Despliegue en Vercel/Render (Fase 7); ver nota de `SameSite=Lax` en `ARCHITECTURE.md` §9.

## Siguiente tarea recomendada
Fase 3 — Intercambios e invitaciones: esquema `events` + `event_participants`, crear/editar intercambio y enlace privado, manteniendo `/dashboard` real.

## Siguiente rama sugerida
`fase-2/landing-dashboard` para estos cambios.
