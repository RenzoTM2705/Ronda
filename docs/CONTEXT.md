# CONTEXT.md — RONDA

> Resumen operativo. Mantener breve y actualizar solo ante cambios relevantes.

## Propósito
RONDA es una plataforma para crear y compartir experiencias privadas. La V1 implementa Amigo Secreto.

## Alcance actual
- Landing pública, cuentas globales, dashboard.
- Crear intercambios, invitar participantes, recopilar preferencias.
- Wishlist por intercambio (integrada a V1).
- Cierre manual de inscripciones y sorteo manual.
- Revelación privada por participante con animación 3D CSS y fallback sin movimiento.
- Despliegue público responsive.

Fuera de V1: IA, Spotify, otros eventos, pagos, chat y app nativa.

## Stack aprobado
- **Frontend**: React + TypeScript + Vite, Tailwind CSS, Motion, animación CSS 3D en la revelación, React Hook Form + Zod, TanStack Query, Zustand solo si aplica.
- **Backend**: Node 20+ + Hono en Render Web Service (D-026).
- **Auth**: Better Auth + username plugin (D-027), sesiones en PostgreSQL.
- **Base de datos**: Supabase PostgreSQL (sin Supabase Auth).
- **Hosting**: Vercel (frontend) + Render (backend) + Supabase (DB).
- **Package manager**: pnpm con workspace (`server/` como package).

**Estado del repo:** producto completo en local. Frontend y backend compilan; auth, esquema Drizzle, intercambios, preferencias, wishlist, sorteo y revelación probados contra PostgreSQL real y contra la base de producción. Revisión automatizada en navegador headless completada; revisión visual manual pendiente. Despliegue en curso.

## Decisiones cerradas
- Nombre: RONDA. Tagline: «Cada encuentro tiene su historia.» Identidad: elegante y emocional.
- Dashboard: hybrid — limpio y funcional, con detalles sofisticados y animaciones puntuales.
- Paleta: `#101712`, `#1D2B22`, `#8DAF91`, `#D5B878`, `#F1EFE8`.
- Cuentas globales reutilizables; una cuenta puede organizar y participar.
- Auth V1: **username + password** (D-022), **Better Auth + username plugin** (D-027). Email opcional, solo formato, sin envío ni verificación real (D-023).
- No se requiere correo electrónico para el flujo habitual (D-008).
- Recuperación de contraseña: **fuera de V1** (D-024).
- Preferencias específicas por intercambio.
- Sorteo manual por organizador; organizador no puede consultar asignaciones; sí puede participar (D-015).
- Re-sorteo permitido antes de revelación; prohibido después.
- Wishlist integrada a V1.
- Revelación con animación 3D CSS, fallback sin movimiento y acceso solo a la asignación propia.
- No IA ni Spotify en V1.
- **Backend en Render** (D-026). Frontend en Vercel. DB en Supabase.
- **Better Auth + username plugin** como solución de auth (D-027).
- **Registro sin email** mediante endpoint propio sobre Better Auth (D-028); sin correos ficticios.
- **Preferencias privadas por intercambio; wishlist con visibilidad `private|assigned|group`, privada por defecto (D-029).**
- **Eliminación de intercambios solo por el organizador, con borrado en cascada (D-031).**
- **Moneda por defecto `PEN`; los intercambios existentes conservan su moneda (D-032).**

## Pendientes técnicos bloqueantes
Ninguno bloquea la V1.

## Deuda técnica planificada (no bloqueante)
1. **P-001 — Auth username/password:** **RESUELTA (D-027, D-028)**. Better Auth + username plugin implementado y probado en local contra PostgreSQL; registro sin email mediante endpoint propio.
2. **P-002 — Enlaces privados:** invitación a evento aprobada; enlace de acceso a cuenta condicionado (D-021).
3. **P-006 — Recuperación de contraseña:** fuera de V1 (D-024).
4. **P-007 — Rate limiting:** in-memory en Render single-instance (D-026).
5. **P-008 — Entorno de producción:** **DESPLEGADO (2026-12-04).** Supabase, Render y Vercel están operativos; `/health` y `/health/db` responden `200` y el proxy `/api/*` de Vercel está verificado. Quedan la migración `0004`, la revisión visual manual, la verificación completa del flujo público y la retirada del proyecto Supabase anterior.

## Estado del proyecto
- Producto completo y desplegado: landing, dashboard, intercambios, invitaciones, preferencias, wishlist, sorteo, revelación y eliminación de intercambios.
- Hecho: monorepo pnpm, frontend/backend verdes, base de producción **Ronda** en Supabase migrada y verificada, auth probada, sorteo atómico con asignaciones privadas, revelación propia, D-001…D-032.
- Documentación actualizada: `README.md`, `ABOUT.md`, índice de `docs/` y documentos de producto, arquitectura, contexto y decisiones.
- Próximo: aplicar la migración `0004` en producción, completar la revisión visual y el flujo público, y eliminar el proyecto Supabase anterior cuando ya no se necesite.
- Bloqueos: ninguno para desarrollar. La migración `0004` cambia el valor por defecto de `events.currency` a `PEN`; hasta aplicarla, la API ya crea eventos con `PEN`, pero el default de PostgreSQL sigue siendo `EUR`.