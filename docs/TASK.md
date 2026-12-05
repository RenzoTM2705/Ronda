# TASK.md — Tarea activa

## Trabajo en curso (2026-12-04)
- Rama `feat/delete-event-pen-currency`: eliminación de intercambios por el organizador (D-031) y moneda por defecto `PEN` (D-032).
- Implementado y verificado en local; falta commit/push y aplicar la migración `0004` al desplegar.
- P-008 (despliegue público) sigue pendiente; ver abajo.

## Tarea
Desplegar RONDA V1 en producción: Supabase (hecho), API en Render y frontend en Vercel.

## Estado
**Base de datos lista y frontend desplegado. La API está en Render, pero el primer build falló y la contraseña de la base en `server/.env` ya no es válida.**
La revisión automatizada en navegador está completada y sus hallazgos corregidos. Queda revisión visual manual por una persona y la verificación en producción.

## Incidente de despliegue (2026-12-03)
- Render clonó `main` (`6622521`) y el build falló con `error TS2688: Cannot find type definition file for 'node'`. Causa: `NODE_ENV=production` hace que pnpm omita `devDependencies`, y el build necesita `typescript` y `@types/node`.
- Corregido en `render.yaml` y README: build `pnpm install --frozen-lockfile --prod=false && pnpm api:build`. En el servicio ya creado hay que actualizar el Build Command en el panel de Render y redesplegar.
- `server/.env` apunta al proyecto correcto (`nobajwbgmvbauquzsrvq`) por el pooler de sesión, pero la conexión devuelve `28P01` (contraseña inválida). Hay que copiar la cadena nueva desde Supabase → Connect tras rotar la contraseña y actualizarla en `server/.env` y en Render.
- La URL pública `https://<ref>.supabase.co` no la usa el backend: la conexión es por `DATABASE_URL` (PostgreSQL). No hace falta añadirla al `.env`.

## Hecho (2026-12-02)
- Proyecto Supabase de producción **Ronda** creado en `us-east-1`.
- Migraciones `0000`–`0003` aplicadas: 12 tablas con RLS activa y sin políticas (el Data API no expone datos), `ronda_perform_draw` ejecutable solo por el rol `postgres`.
- `server/.env` apunta al **pooler de sesión** (`aws-2-us-east-1.pooler.supabase.com:5432`, `sslmode=require`), que funciona por IPv4 desde Render.
- Verificado contra la base nueva con el servidor real: `/health`, `/health/db`, registro, sesión, evento, invitación, unión, preferencias, wishlist, cierre, sorteo, revelación propia, bloqueo de re-sorteo y límites de acceso. Datos de prueba eliminados (0 filas).
- Rate limiting de auth corregido para proxies: la API usa `X-Real-IP` (que Vercel sobrescribe con el visitante) y cae al último salto de `X-Forwarded-For`, de modo que Better Auth recibe un solo valor y los límites son por cliente, no un único cupo compartido. Verificado: una IP agota su cupo y otra sigue entrando.
- `render.yaml` creado (servicio `ronda-api`, región Virginia, plan gratuito, health check `/health`).
- Frontend publicado en Vercel (`https://ronda-red-eight.vercel.app`).
- `vercel.json` reescribe `/api/*` hacia `https://ronda-pjjo.onrender.com/api/*`: el navegador ve un único origen y `SameSite=Lax` funciona sin dominio propio. `VITE_API_URL` pasa a ser opcional; sin ella el build usa el origen de la página y en desarrollo `localhost:3001`.

## Pendiente
- [ ] Crear el **Web Service** en Render (no Static Site): `ronda-api`, Virginia, rama `main`, build `pnpm install --frozen-lockfile --prod=false && pnpm api:build`, start `pnpm api:start`, health check `/health`.
- [ ] Definir en Render `NODE_ENV=production`, `NODE_VERSION=22.22.0`, `PORT=10000`, `DATABASE_URL`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL=https://ronda-red-eight.vercel.app` y `CORS_ORIGIN=https://ronda-red-eight.vercel.app`. `BETTER_AUTH_URL` es el origen que ve el navegador (Vercel), no la URL de Render, porque la API se consume a través del proxy.
- [ ] Generar un `BETTER_AUTH_SECRET` nuevo para producción (no reutilizar el local).
- [ ] Redesplegar Vercel tras publicar el proxy de `vercel.json`. No hace falta `VITE_API_URL`; si se define, debe apuntar a `https://ronda-red-eight.vercel.app`.
- [ ] **Rotar la contraseña de la base**: la actual se compartió por chat y debe considerarse expuesta (`Reset database password` en Supabase; luego actualizar `server/.env` y Render).
- [ ] Verificar en producción: `/health`, `/health/db`, proxy `/api`, cookies, CORS, registro, login, invitación, sorteo y revelación. Revisar en los logs de Render que no aparezca el aviso de IP de Better Auth.
- [ ] Configurar un monitor externo de `/health` si se usa el plan gratuito de Render.
- [ ] Borrar el proyecto Supabase anterior solo tras verificar el nuevo.

## Datos necesarios
- Nombre definitivo del servicio de Render (propuesta: `ronda-api`) y su URL pública.
- Confirmación de que la base anterior no tiene datos que conservar.
- Aprobación para rotar la contraseña de la base y actualizarla en Render.

## Criterios de aceptación
- [ ] La API responde en HTTPS y `/health/db` confirma la base nueva.
- [ ] El frontend carga desde Vercel y habla con la API a través del proxy, sin errores de CORS.
- [ ] Registro, login y sesión funcionan con cookies `SameSite=Lax`.
- [ ] Un intercambio completo funciona: invitación, preferencias, sorteo y revelación.
- [ ] Los logs de Render no muestran el aviso de IP de Better Auth.
- [ ] Ningún secreto está versionado.
- [ ] La contraseña expuesta en el chat ya no es válida.
- [ ] La base anterior se elimina solo después de verificar la nueva.
