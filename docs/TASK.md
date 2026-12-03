# TASK.md — Tarea activa

## Tarea
Desplegar RONDA V1 en producción: Supabase (hecho), API en Render y frontend en Vercel.

## Estado
**Base de datos lista. Despliegue pendiente de cuentas, dominio y aprobación explícita.**
La revisión automatizada en navegador está completada y sus hallazgos corregidos. Queda revisión visual manual por una persona y la publicación.

## Hecho (2026-12-02)
- Proyecto Supabase de producción **Ronda** creado en `us-east-1`.
- Migraciones `0000`–`0003` aplicadas: 12 tablas con RLS activa y sin políticas (el Data API no expone datos), `ronda_perform_draw` ejecutable solo por el rol `postgres`.
- `server/.env` apunta al **pooler de sesión** (`aws-2-us-east-1.pooler.supabase.com:5432`, `sslmode=require`), que funciona por IPv4 desde Render.
- Verificado contra la base nueva con el servidor real: `/health`, `/health/db`, registro, sesión, evento, invitación, unión, preferencias, wishlist, cierre, sorteo, revelación propia, bloqueo de re-sorteo y límites de acceso. Datos de prueba eliminados (0 filas).
- Rate limiting de auth corregido para proxies: `X-Forwarded-For` se reduce al último salto antes de Better Auth, de modo que los límites son por cliente y no un único cupo compartido. Verificado: 5 registros por IP permitidos, el sexto devuelve `429`, otra IP vuelve a entrar.
- `render.yaml` creado (servicio `ronda-api`, región Virginia, plan gratuito, health check `/health`).

## Pendiente
- [ ] Crear el servicio en Render desde `render.yaml` (o manual) y definir `DATABASE_URL`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `CORS_ORIGIN` y `NODE_ENV=production`.
- [ ] Generar un `BETTER_AUTH_SECRET` nuevo para producción (no reutilizar el local).
- [ ] Crear el proyecto de Vercel y publicar el frontend.
- [ ] Elegir dominio propio con subdominios (`app.` + `api.`) o proxy same-origin en Vercel. Sin una de las dos, `SameSite=Lax` impide la sesión entre `*.vercel.app` y `*.onrender.com`.
- [ ] **Rotar la contraseña de la base**: la actual se compartió por chat y debe considerarse expuesta (`Reset database password` en Supabase; luego actualizar `server/.env` y Render).
- [ ] Verificar en producción: cookies, CORS, registro, login, invitación, sorteo y revelación.
- [ ] Configurar un monitor externo de `/health` si se usa el plan gratuito de Render.
- [ ] Borrar el proyecto Supabase anterior solo tras verificar el nuevo.

## Datos necesarios
- Nombre y región definitivos del servicio de Render (propuesta: `ronda-api`, Virginia).
- URL pública del proyecto de Vercel.
- Decisión de dominio (subdominios propios) o confirmación del proxy en Vercel.
- Confirmación de que la base anterior no tiene datos que conservar.

## Criterios de aceptación
- [ ] La API responde en HTTPS y `/health/db` confirma la base nueva.
- [ ] El frontend carga desde Vercel y habla con la API sin errores de CORS.
- [ ] Registro, login y sesión funcionan con cookies `SameSite=Lax`.
- [ ] Un intercambio completo funciona: invitación, preferencias, sorteo y revelación.
- [ ] Ningún secreto está versionado.
- [ ] La contraseña expuesta en el chat ya no es válida.
- [ ] La base anterior se elimina solo después de verificar la nueva.
