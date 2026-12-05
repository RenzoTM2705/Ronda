# DECISIONS.md — RONDA

Estados: **APROBADA**, **APROBADA PARCIAL/CONDICIONADA**, **PENDIENTE**, **DESCARTADA**, **APLAZADA**. Cambiar estados solo cuando exista evidencia o aprobación del propietario.

## Aprobadas

| ID | Decisión | Estado / detalle |
|---|---|---|
| D-001 | Nombre de producto | **APROBADA:** RONDA. |
| D-002 | Tagline | **APROBADA:** «Cada encuentro tiene su historia.» |
| D-003 | Personalidad | **APROBADA:** elegante y emocional. |
| D-004 | Paleta | **APROBADA:** `#101712`, `#1D2B22`, `#8DAF91`, `#D5B878`, `#F1EFE8`. |
| D-005 | Dashboard | **APROBADA:** hybrid; funcional y limpio con detalles visuales sofisticados. |
| D-006 | Alcance V1 | **APROBADA:** Amigo Secreto; otros eventos quedan para el futuro. |
| D-007 | Cuentas | **APROBADA:** cuenta global reutilizable para organizar y participar en varios intercambios. |
| D-008 | Email | **APROBADA:** no exigir correo para el registro/acceso habitual. El email es opcional en el perfil y no es identificador de login. |
| D-009 | Sorteo | **APROBADA:** manual, ejecutado por el organizador al cerrar inscripciones. |
| D-010 | Privacidad | **APROBADA:** organizador no puede ver asignaciones individuales; cada participante ve solo la propia. |
| D-011 | Preferencias | **APROBADA:** preferencias por intercambio. |
| D-012 | IA / Spotify | **APROBADA:** no incluir en V1. |
| D-013 | Responsive | **APROBADA:** mobile-first. |
| D-014 | 3D | **APROBADA:** puede usarse en landing y revelación; no sobrecargar dashboard. Debe tener fallback y respetar reduced motion. |
| D-015 | Organizador participante | **APROBADA:** el organizador **sí** puede participar en su propio intercambio, sujeto a las reglas que el evento permita (p. ej. restricciones entre personas). El servidor valida la regla; no se autoasigna. |
| D-016 | Re-sorteo | **APROBADA:** permitido antes de la revelación (estado `drawn` sin revelaciones); prohibido después de la primera revelación. Re-sorteo es idempotente por `draw_id` y nunca sobrescribe silenciosamente un sorteo revelado. |
| D-017 | Wishlist | **APROBADA:** integrada a V1 como requisito, no como deseable. Visibilidad controlada por el usuario; no expuesta a todo el grupo por defecto. |
| D-018 | 3D en release | **APROBADA:** 3D incluido en V1 en la revelación mediante animación CSS, con fallback sin movimiento (`prefers-reduced-motion`) y sin dependencias 3D adicionales. |
| D-019 | Backend privilegiado del sorteo | **APROBADA:** función SQL `SECURITY DEFINER` + endpoint server-side fino. El organizador no tiene `SELECT` sobre `gift_assignments`. |
| D-020 | Stack y package manager | **APROBADA:** Vite + React + TS + Tailwind + Motion + RHF/Zod + TanStack Query + Zustand (si aplica) + Supabase PostgreSQL + pnpm. **Hosting del backend reemplazado por D-026 (Render).** Frontend sigue en Vercel. |
| D-021 | Enlace de acceso a cuenta | **APROBADA PARCIAL/CONDICIONADA:** no se implementa en el flujo base. Solo se evaluará si el proyecto avanza bastante y P-001/P-006 están resueltas; requiere nueva aprobación explícita antes de implementar. |
| D-022 | Autenticación V1 | **APROBADA:** login por **username + password**. Sin email como identificador. Sin correos ficticios. Sin OAuth ni proveedores sociales en V1. |
| D-023 | Email en V1 | **APROBADA:** email **opcional** en el perfil. En V1 solo se valida su **formato** en cliente y servidor. **No se envía, no se verifica, no se almacena token de verificación, no se usa para login ni para recuperación.** La verificación real de email se decidirá cuando se implemente recuperación (post-V1). |
| D-024 | Recuperación de contraseña | **APROBADA:** **fuera de V1**. No se implementa en el release inicial. Se documenta como deuda planificada; requiere nueva aprobación explícita y nueva decisión de canales (email/SMS/códigos) antes de implementar. |
| D-025 | Pruebas técnicas de auth | **APROBADA:** P-001 y P-006 quedan **APLAZADAS**. No bloquean la V1. Se validarán cuando exista repo y auth mínima implementada, como deuda técnica controlada. Esa validación queda pospuesta, no eliminada. |
| D-026 | Hosting del backend | **APROBADA:** backend server-side en **Render Web Service** (Node 20+, Hono). PostgreSQL en Supabase. Frontend en Vercel. CORS restringido al dominio Vercel y `localhost:5173` en dev. Cookies `HttpOnly`, `Secure`, `SameSite=Lax`. Secretos solo en Render Environment, nunca en frontend. **Reemplaza parcialmente D-020 en lo relativo al hosting del backend.** Requiere rate limiting desde MVP. |

## Pendientes de validación técnica (no bloqueantes de V1 tras D-024/D-025)

| ID | Decisión pendiente | Qué debe comprobarse |
|---|---|---|
| P-001 | Autenticación username/password sin email | **RESUELTA (D-027, D-028).** Implementada y probada en local contra PostgreSQL: registro sin email, login, logout, sesión y rate limiting. Pendiente solo validación en producción (P-008). |
| P-002 | Enlaces privados | **Invitación a evento: aprobada.** Enlace de acceso a cuenta: condicionado (D-021). Definir alcance, expiración, revocación, hash y protección ante filtraciones para la invitación. |
| P-006 | Recuperación de cuenta | **APLAZADA (D-024, D-025).** Canales (email/SMS/códigos), generación, almacenamiento hasheado, expiración y regeneración. No se implementa en V1. |
| P-007 | Rate limiting multi-instancia | **APLAZADA.** MVP usa rate limiting in-memory en Render single-instance. Si Render escala horizontalmente, migrar a Upstash Redis. No bloqueante para MVP. |
| P-008 | Entorno de producción | **DESPLEGADO (2026-12-04).** Proyecto Supabase **Ronda**, API en Render y frontend en Vercel operativos. `/health` y `/health/db` responden `200`; el proxy `/api/*` de Vercel está verificado. La migración `0004` está aplicada y el default de la moneda es `PEN`. Quedan la revisión visual manual, la verificación completa del flujo público y la retirada del proyecto Supabase anterior. |

## Nueva decisión derivada de esta conversación

| ID | Decisión | Estado / detalle |
|---|---|---|
| D-027 | Solución de auth V1 | **APROBADA:** **Better Auth + username plugin**, sesiones en PostgreSQL Supabase vía adapter oficial. Password con `scrypt`/bcrypt interno de Better Auth. `email` opcional nullable (D-023), nunca identificador de login. Sin OAuth. Sin recuperación en V1 (D-024). Rate limiting añadido por nosotros. |
| D-028 | Registro sin email sobre Better Auth | **APROBADA:** Better Auth exige `email` en su endpoint de registro, así que RONDA añade `POST /api/auth/sign-up/username`. Reutiliza el hash de contraseña, `linkAccount`, `createSession` y `setSessionCookie` de Better Auth; no reimplementa criptografía ni sesiones. `email` se guarda como `NULL` y nunca se usa para login. No se usan correos ficticios. Revisar el endpoint al actualizar Better Auth. |
| D-029 | Visibilidad de preferencias y wishlist | **APROBADA (derivada de D-010, D-011 y D-017):** las preferencias son privadas de su dueño hasta el sorteo; el gifter las verá al revelarse la asignación. La wishlist tiene visibilidad elegida por su dueño: `private` (por defecto), `assigned` (solo quien le regale, efectivo desde la revelación) o `group` (todo el grupo, opt-in explícito). Nunca se expone la wishlist al grupo por defecto (D-017). |
| D-030 | Revelación de la asignación | **APROBADA (derivada de D-010 y D-016):** `POST /api/events/:id/reveal` exige sesión y membresía, localiza la fila del sorteo activo donde el usuario es `giver_id` y marca solo esa fila con `revealed_at`. Devuelve el destinatario, sus preferencias y su wishlist si es `assigned` o `group`; con `private` no devuelve elementos. La primera revelación bloquea el re-sorteo. Ningún endpoint devuelve asignaciones ajenas ni permite al organizador consultarlas. |
| D-031 | Eliminación de intercambios | **APROBADA:** solo el organizador puede eliminar su intercambio mediante `DELETE /api/events/:id`. La operación borra en cascada participantes, invitaciones, preferencias, wishlists, elementos de wishlist, sorteos y asignaciones. La UI pide confirmación explícita y advierte de que la acción es irreversible. |
| D-032 | Moneda por defecto | **APROBADA:** la moneda por defecto de los intercambios pasa de `EUR` a `PEN` (sol peruano). Los intercambios existentes conservan la moneda con la que se crearon. |

## Descartadas para V1
- IA para sugerencias de regalos.
- Integración con Spotify.
- Módulos de cumpleaños, viajes, reuniones y otros eventos.
- Pagos y suscripciones.
- Email sintético derivado del username para simular Supabase Auth (viola D-008 y "no correos ficticios").
- Envío y verificación real de email en V1 (D-023).
- Recuperación de contraseña en V1 (D-024).
- **Supabase Auth estándar** como solución de auth (no acepta username, viola D-022).
- **Lucia Auth** (deprecada, sin mantenimiento activo).
- **Auth propia desde cero** (Hono + argon2 + sesiones manuales): descartada por mayor superficie de error; Better Auth cumple D-022 sin reimplementar criptografía ni sesiones.