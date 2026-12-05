# MEMORY.md — RONDA

> Mantener solo contexto estable. No usar como changelog.

## Decisiones estables
- Marca: RONDA. Frase: «Cada encuentro tiene su historia.»
- Identidad: elegante y emocional. Dashboard hybrid.
- Paleta: `#101712`, `#1D2B22`, `#8DAF91`, `#D5B878`, `#F1EFE8`.
- V1 enfocada exclusivamente en Amigo Secreto.
- Cuentas globales reutilizables. Preferencias por intercambio. Sorteo manual.
- Organizador no puede consultar asignaciones individuales. Sí puede participar (D-015).
- Re-sorteo permitido antes de revelación; prohibido después (D-016).
- Wishlist integrada a V1 (D-017).
- 3D CSS en la revelación con fallback sin movimiento (D-018).
- Backend del sorteo: `SECURITY DEFINER` + endpoint fino (D-019); implementado con `ronda_perform_draw`, RLS y `REVOKE`.
- Stack: Vite + React + TS + Tailwind + Motion + RHF/Zod + TanStack Query + Zustand (si aplica) + Supabase PostgreSQL + pnpm.
- **Hosting: Vercel (frontend) + Render (backend) + Supabase (DB) — D-026.**
- **Auth V1: Better Auth + username plugin (D-027).** username + password. Email opcional solo formato (D-023). Sin OAuth. Sin recuperación (D-024).
- **Registro sin email: endpoint propio sobre Better Auth (D-028).** No se usan correos ficticios.
- **Preferencias privadas y wishlist con visibilidad `private|assigned|group` (D-029), privada por defecto.**
- **Eliminación de intercambios solo por el organizador, con borrado en cascada y confirmación (D-031).**
- **Moneda por defecto: `PEN` (D-032); los intercambios existentes conservan su moneda.**
- Backend: Hono en Render; tablas Better Auth `user`, `session`, `account`, `verification` con Drizzle; migraciones en `server/migrations`.
- Enlace de acceso a cuenta: condicionado, no en flujo base (D-021).

## Restricciones
- No desplegar, publicar, hacer commits ni modificar producción sin solicitud explícita.
- No cambiar stack, hosting o dependencias sin aprobación.
- No usar correo falso para simular autenticación sin email.
- No debilitar seguridad para cumplir plazo.
- No implementar otros módulos de eventos en V1.
- Las sesiones no comparten memoria automáticamente: los documentos de continuidad deben bastar para retomar el trabajo.
- **Rate limiting obligatorio desde MVP** en Render (no serverless, no gratis por defecto).
- **Cookies `HttpOnly` + `Secure` + `SameSite=Lax`**, CORS con `origin` explícito (nunca `*` con `credentials: true`).

## Preferencias de colaboración
- Trabajar en tareas pequeñas y verificables.
- Explicar decisiones relevantes.
- Auditar plantillas antes de reemplazarlas.
- Evitar duplicación documental.
- No avanzar sobre decisiones pendientes que afecten arquitectura o seguridad.
- Priorizar frontend de alta calidad sin descuidar funcionamiento real.

## Estado
- Producto completo y desplegado: landing, dashboard, intercambios, invitaciones, preferencias, wishlist, sorteo, revelación y eliminación de intercambios.
- Hecho: monorepo pnpm, frontend/backend verdes, base de producción **Ronda** en Supabase migrada y verificada, auth probada, D-001…D-032. Render, Vercel y el proxy `/api/*` están operativos.
- Documentación actualizada: `README.md`, `ABOUT.md`, índice de `docs/`, producto, arquitectura, contexto y decisiones.
- Próximo: completar la revisión visual y el flujo público, y eliminar el proyecto Supabase anterior cuando ya no se necesite. La migración `0004` está aplicada en producción (`events.currency` por defecto `PEN`).
- Bloqueos: ninguno para desarrollar. Deuda: P-002, P-006, P-007; cierre operativo de P-008.