# TASK.md — Tarea activa

## Tarea

Cerrar la V1 desplegada: revisar visualmente el producto y verificar el flujo público completo.

## Estado

**RONDA V1 está desplegada y migrada.** El frontend en Vercel, la API en Render y la base de datos en Supabase están operativos. La migración `0004` está aplicada en producción y el default de `events.currency` es `PEN`. La documentación está actualizada en `README.md`, `ABOUT.md` y `docs/`. Queda el cierre operativo y la verificación manual.

## Hecho (2026-12-04)

- Eliminación de intercambios por el organizador, con confirmación explícita y borrado en cascada (D-031).
- Moneda por defecto `PEN` en formulario, servicio y esquema; migración `0004` aplicada en producción (D-032).
- Documentación actualizada: propósito del producto, guía de uso, `ABOUT.md`, índice de `docs/`, producto, arquitectura, contexto y decisiones.
- API y proxy de Vercel verificados: `/health` y `/health/db` responden `200`; `/api/me` responde `401` sin sesión.
- `pnpm lint`, `pnpm typecheck`, `pnpm build`, `pnpm api:lint`, `pnpm api:typecheck` y `pnpm api:build` en verde antes de publicar.

## Pendiente

- [x] Aplicar la migración `0004_stormy_rafael_vega.sql` en la base de producción.
- [ ] Revisión visual manual en móvil, tablet y escritorio.
- [ ] Verificar el flujo público completo: registro, login, sesión persistente, invitación, preferencias, wishlist, cierre, sorteo, revelación y eliminación.
- [ ] Confirmar que un participante no organizador recibe `403` al intentar eliminar un intercambio.
- [ ] Revisar en los logs de Render que no aparezca el aviso de IP de Better Auth.
- [ ] Confirmar el monitor externo de `/health` cada 5–10 minutos para el plan gratuito de Render.
- [ ] Eliminar el proyecto Supabase anterior cuando ya no se necesite.
- [ ] Confirmar que ningún secreto está versionado y que la contraseña expuesta por chat ya no se usa.

## Criterios de aceptación

- [x] La API responde en HTTPS y `/health/db` confirma la base de producción.
- [x] El frontend carga desde Vercel y habla con la API a través del proxy.
- [x] El proxy responde `401` sin sesión, sin errores de CORS.
- [ ] Registro, login y sesión funcionan con cookies `SameSite=Lax` desde el dominio público.
- [ ] Un intercambio completo funciona: invitación, preferencias, wishlist, sorteo y revelación.
- [ ] Solo el organizador puede eliminar su intercambio; el resto recibe `403`.
- [x] La moneda por defecto es `PEN` en la aplicación y en la base de datos.
- [ ] Los logs de Render no muestran el aviso de IP de Better Auth.
- [ ] Ningún secreto está versionado.
- [ ] La base anterior se elimina solo después de verificar la nueva.
