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

**Estado del repo:** producto completo en local. Frontend y backend compilan; auth, esquema Drizzle, intercambios, preferencias, wishlist, sorteo y revelación probados contra PostgreSQL real. Pendiente: despliegue en producción.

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

## Pendientes técnicos bloqueantes
Ninguno bloquea la V1.

## Deuda técnica planificada (no bloqueante)
1. **P-001 — Auth username/password:** **RESUELTA (D-027, D-028)**. Better Auth + username plugin implementado y probado en local contra PostgreSQL; registro sin email mediante endpoint propio.
2. **P-002 — Enlaces privados:** invitación a evento aprobada; enlace de acceso a cuenta condicionado (D-021).
3. **P-006 — Recuperación de contraseña:** fuera de V1 (D-024).
4. **P-007 — Rate limiting:** in-memory en Render single-instance (D-026).
5. **P-008 — Entorno de producción:** falta crear Supabase, definir secretos en Render y confirmar orígenes de Vercel.

## Estado del proyecto
- Producto completo en local: landing, dashboard, intercambios, invitaciones, preferencias, wishlist, sorteo y revelación.
- Hecho: monorepo pnpm, frontend/backend verdes, esquema migrado en **Supabase RondaDB**, auth probada, sorteo atómico con asignaciones privadas, revelación propia, D-001…D-029.
- Próximo: revisión visual y despliegue en producción.
- Bloqueos: ninguno para desarrollar. El despliegue requiere aprobación explícita.