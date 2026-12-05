# ARCHITECTURE — RONDA

## 1. Principios
- Monolito modular: evitar microservicios para la V1.
- Separación por dominios funcionales.
- Seguridad y autorización server-side.
- Datos mínimos y permisos explícitos.
- Frontend desacoplado de reglas privilegiadas.
- Evolución futura por módulos, sin implementar otros tipos de evento ahora.

## 2. Stack aprobado
- React + TypeScript + Vite.
- Tailwind CSS.
- Motion.
- Animación CSS 3D en la revelación, sin dependencias 3D adicionales (D-018).
- React Hook Form + Zod.
- TanStack Query.
- Zustand solo para estado global de UI que realmente lo requiera.
- Supabase PostgreSQL.
- Supabase Storage solo si se requieren archivos.
- Vercel para frontend.
- Render Web Service (Node 20+, Hono) para backend (D-026).
- Better Auth + username plugin para autenticación (D-027).
- pnpm con workspace (`server/` como package).

Versiones fijadas en `package.json`; no actualizar sin aprobación.

## 3. Módulos conceptuales
- Identity: autenticación, sesiones y recuperación.
- Users: perfil global.
- Events: entidad general del intercambio.
- Participants: relación usuario-intercambio.
- Invitations: invitaciones y tokens.
- Permissions: reglas de acceso.
- GiftExchange: preferencias, wishlist, sorteo y asignaciones.

En V1, `Events` se usa únicamente para Amigo Secreto. Evitar construir abstracciones genéricas prematuras.

## 4. Modelo de datos
Tablas de autenticación ya implementadas (Better Auth + Drizzle, migración `server/migrations/0000_*.sql`):
- `user` — `id` (UUID), `name`, `email` nullable, `emailVerified`, `image`, `username` único, timestamps.
- `session` — token único, expiración, IP/user-agent, FK a `user` con `ON DELETE CASCADE`.
- `account` — credenciales (`providerId = 'credential'`, hash de contraseña), FK a `user`.
- `verification` — reservada para futuras verificaciones; no se usa en V1.

Tablas de dominio (migración `server/migrations/0001_*.sql`):
- `events` — `uuid`, organizador, nombre, descripción, fecha, presupuesto (céntimos), moneda, reglas, `status` (`draft|open|closed|drawn|completed|cancelled`), timestamps.
- `event_participants` — `eventId`, `userId`, `role` (`organizer|participant`), `UNIQUE(event_id, user_id)`.
- `event_invitations` — `eventId`, `token_hash` (SHA-256, único), `created_by`, `expires_at`, `revoked_at`. El token en claro no se persiste.

Tablas de dominio (migración `server/migrations/0002_*.sql`):
- `participant_preferences` — preferencias por evento y usuario (gustos, cosas a evitar, ideas, tallas, notas), `UNIQUE(event_id, user_id)`.
- `wishlists` — una por evento y usuario, `visibility` (`private|assigned|group`, por defecto `private`), `UNIQUE(event_id, user_id)`, CHECK de visibilidad.
- `wishlist_items` — título, URL http(s), precio en céntimos, notas y orden; CHECK de precio y longitud.

Tablas de dominio (migración `server/migrations/0003_*.sql`):
- `draws` — `uuid` como clave de idempotencia, `event_id`, `created_by`, `participant_count`, `algorithm_version`, `superseded_at`; índice parcial único de sorteo activo por evento.
- `gift_assignments` — `draw_id`, `giver_id`, `recipient_id`, `revealed_at`; CHECK de no autoasignación y `UNIQUE(draw_id, giver_id|recipient_id)`.

Configuración de dominio (migración `server/migrations/0004_*.sql`):
- `events.currency` usa `PEN` como moneda por defecto (D-032). Los intercambios existentes conservan la moneda con la que se crearon.

Restricciones mínimas:
- Un usuario no participa dos veces en el mismo evento.
- Una asignación por participante en un sorteo válido.
- Un destinatario no puede repetirse dentro del mismo sorteo.
- No autoasignación.
- Las asignaciones no son consultables por el organizador.
- Las invitaciones deben ser revocables y tener expiración.
- El organizador puede ser participante del mismo evento; el sorteo valida reglas del evento (D-015).
- Solo el organizador puede eliminar un intercambio. El borrado es en cascada: participantes, invitaciones, preferencias, wishlists, elementos de wishlist, sorteos y asignaciones (D-031).

## 5. Seguridad del sorteo
- Ejecutar algoritmo en entorno server-side confiable.
- Validar estado del evento y permisos del organizador.
- Validar cantidad y restricciones de participantes.
- Calcular una permutación válida sin autoasignaciones.
- Verificar unicidad de origen/destino y todas las restricciones.
- Persistir sorteo y asignaciones en una transacción/operación atómica.
- Evitar devolver la lista de asignaciones al organizador.
- Consultar la asignación mediante una operación que verifica identidad del participante.
- Registrar evento de auditoría sin registrar destinatarios en logs accesibles al organizador.
- Backend privilegiado (D-019): función SQL `SECURITY DEFINER` + endpoint server-side fino. El organizador no tiene `SELECT` sobre `gift_assignments`.
- Proteger reintentos y doble ejecución (idempotencia/lock).
- Re-sorteo (D-016): permitido antes de revelación, prohibido después, idempotente por `draw_id`.
- Implementación actual: `ronda_perform_draw(uuid, text, uuid)` con `SECURITY DEFINER`, `search_path = public, pg_temp`, `FOR UPDATE` sobre el evento y `REVOKE` de ejecución a `PUBLIC`, `anon` y `authenticated`. RLS activa sin políticas en `draws` y `gift_assignments`.
- `POST /api/events/:id/draw` devuelve únicamente metadatos (`id`, `participantCount`, `createdAt`, `revealedCount`, `canRedraw`), nunca orígenes ni destinatarios.
- `POST /api/events/:id/reveal` lee solo la fila donde el usuario autenticado es `giver_id` del sorteo activo, marca `revealed_at` de forma idempotente y devuelve el destinatario con sus preferencias y la wishlist que haya compartido. No acepta ids de usuario desde el cliente.
- La wishlist `assigned` solo se sirve al gifter del sorteo activo; `private` nunca se sirve a terceros y `group` se sirve a cualquier miembro.

No confiar en el cliente para elegir participantes, destinatarios, roles o estado del sorteo.

## 6. Invitaciones y enlaces privados
Distinguir:
1. Enlace de invitación a un evento: permite solicitar/incorporarse a un intercambio según estado y reglas.
2. Enlace de acceso a cuenta: equivale a una credencial de autenticación y tiene riesgo mucho mayor.

Para ambos: token criptográficamente aleatorio, hash almacenado, alcance mínimo, expiración, revocación, uso limitado cuando corresponda, HTTPS y no incluir token en logs/analytics. Enlace de acceso a cuenta: **APROBADA PARCIAL/CONDICIONADA (D-021).** No se implementa en el flujo base. Solo se evaluará si el proyecto avanza bastante y P-001/P-006 están resueltas; requiere nueva aprobación explícita.

## 7. Autenticación
Resuelta con **Better Auth + username plugin** (D-027) y **registro sin email** mediante endpoint propio (D-028).

Flujo implementado:
1. `POST /api/auth/sign-up/username` valida `username`, `name` y `password`, comprueba disponibilidad, crea el usuario con `email = NULL`, vincula la cuenta `credential` con el hash de Better Auth y crea la sesión.
2. `POST /api/auth/sign-in/username` lo gestiona Better Auth; no requiere email.
3. `GET /api/auth/get-session` y `POST /api/auth/sign-out` gestionan la sesión.
4. `GET /api/me` demuestra la protección server-side.

Garantías:
- Hash de contraseña mediante Better Auth (no hashes caseros).
- Sesiones en PostgreSQL, cookie `HttpOnly`, `SameSite=Lax`, `Secure` en producción, 30 días con refresco diario.
- Rate limiting en memoria (60 req/min global; 10/min login; 5/min registro) — P-007 si escala.
- CORS con orígenes explícitos y `credentials: true`.
- Validación de entorno al arrancar; en producción exige HTTPS y secreto no placeholder.

No se usan correos ficticios, contraseñas en texto plano ni autenticación solo frontend.

## 8. Frontend
Estructura real en `src/`:
- `src/app`: providers, `App`, **router ligero** (`router.ts`, `Link`, `routes`).
- `src/features/auth`, `src/features/landing`, `src/features/dashboard`, `src/features/not-found`.
- `src/components`: `ui` reutilizables, `layout`, `brand`, `Link`, iconos.
- `src/services`: cliente de API.
- `src/hooks`, `src/lib`, `src/styles`, `src/assets`.

Rutas de API del intercambio:
- `GET/POST /api/events`, `GET/PATCH/DELETE /api/events/:id`
- `POST /api/events/:id/invitations`, `GET /api/events/:id/invitations`, `DELETE /api/events/:id/invitations/:invitationId`
- `GET/PUT /api/events/:id/preferences`
- `GET/PUT /api/events/:id/wishlist`, `POST /api/events/:id/wishlist/items`, `PATCH/DELETE /api/events/:id/wishlist/items/:itemId`
- `GET /api/events/:id/members/:userId/wishlist`
- `POST /api/events/:id/close`
- `POST /api/events/:id/draw`, `GET /api/events/:id/draw` (solo organizador; solo metadatos)
- `POST /api/events/:id/reveal` (solo la asignación propia)

Rutas de frontend:
- `/` landing pública
- `/login`, `/register` (alias visual del mismo `AuthPanel`)
- `/dashboard` protegida (`RequireAuth`)
- `/events/new`, `/events/:id`, `/events/:id/edit` protegidas
- `/events/:id/preferences` protegida (preferencias y wishlist propias)
- `/events/:id/members/:userId/wishlist` protegida (wishlist `group`, propia o `assigned` para su gifter)
- `/events/:id/reveal` protegida (revelación de la asignación propia)
- `/join/:token` protegida con `?next=` seguro
- `*` 404

El sorteo se controla desde `DrawPanel` dentro de `/events/:id`, visible solo para el organizador. La revelación se sirve en `RevealPage` y solo muestra la asignación del usuario autenticado.

La eliminación del intercambio se ofrece en `/events/:id` únicamente al organizador. La interfaz pide confirmación explícita, muestra el error si la API falla y, al completarse, vuelve al panel. La autorización real está en el servidor: `DELETE /api/events/:id` valida la sesión y que el usuario sea el organizador antes de borrar.

Router sin dependencia: historia del navegador, `popstate`, `Link`, foco, `aria-current`, título por página. `vercel.json` reescribe `/(.*)` a `index.html`.

## 9. Operación
- `.env.example` sin secretos.
- Validación de configuración al arrancar.
- Migraciones versionadas y revisadas.
- RLS y pruebas de autorización cuando el acceso directo a tablas lo requiera.
- Logs sin tokens, contraseñas ni asignaciones.
- Rate limiting para login, invitaciones y sorteo.
- Backups y plan de rollback antes de datos reales.

### Estado del despliegue
- Frontend: https://ronda-red-eight.vercel.app
- API: https://ronda-pjjo.onrender.com
- `/health` y `/health/db` responden `200`; el proxy `/api/*` de Vercel está operativo.
- La migración `0004` debe aplicarse en producción al desplegar; hasta entonces, la API ya crea eventos con `PEN`, pero el valor por defecto de PostgreSQL sigue siendo `EUR`.

### Conexión a Supabase en producción
- La conexión directa (`db.<ref>.supabase.co:5432`) es solo IPv6; Render no garantiza IPv6 de salida.
- Usar el **pooler de sesión** (`aws-<índice>-<región>.pooler.supabase.com:5432`) con `sslmode=require`. El índice y la región **no se deducen**: se copian del diálogo *Connect* del panel de Supabase.
- La misma cadena sirve para `pnpm db:migrate` y para el runtime. `postgres.js` usa `prepare: false` y un pool pequeño (D-026).
- El Data API queda inaccesible: todas las tablas tienen RLS activa y ninguna política.

### Rate limiting detrás de Vercel y Render
- Better Auth calcula el límite por IP a partir de `X-Forwarded-For`. Si la cabecera llega con varios saltos y no hay `trustedProxies`, cae a un único cupo compartido.
- En producción el navegador llama a `/api/*` en el origen de Vercel y `vercel.json` lo reescribe a Render. Vercel **sobrescribe** `X-Forwarded-For` y `X-Real-IP` con la IP del visitante; no reenvía una cadena del cliente.
- La API prefiere `X-Real-IP` y, si no existe, usa el último salto de `X-Forwarded-For`, de modo que Better Auth recibe un solo valor y el límite sigue siendo por cliente.
- El almacén sigue siendo en memoria (P-007): se reinicia con el proceso.
- Render es accesible también por su URL pública, así que un cliente directo podría falsificar `X-Real-IP` y elegir su cupo. No expone datos, pero si se quiere cerrar del todo, restringir el origen a tráfico de Vercel con un secreto compartido.

### Build en Render
- `NODE_ENV=production` se aplica también al build y pnpm omite `devDependencies`; `tsc` y `@types/node` desaparecen.
- El build debe ser `pnpm install --frozen-lockfile --prod=false && pnpm api:build`.
- `NODE_VERSION` se fija explícitamente para que el rango `engines` sin límite superior no resuelva a la última versión de Node.

### Render en plan gratuito
- El servicio gratuito se suspende tras unos 15 minutos sin tráfico.
- Un monitor externo (UptimeRobot u otro) puede hacer `GET /health` cada 5–10 minutos para mantenerlo despierto.
- Mantenerlo activo 24/7 consume casi todas las horas de instancia gratuitas del mes; conviene verificar el límite vigente en Render.
- El ping no sustituye el rate limiting, los backups ni el control de errores.

### Cookies en producción (SameSite=Lax)
Las cookies de sesión usan `SameSite=Lax` (D-026). El navegador solo las envía en peticiones cross-site si frontend y API comparten el mismo sitio registrable. Por tanto, el despliegue debe cumplir una de estas opciones:

1. **Subdominios del mismo dominio** (recomendado): `app.dominio.com` + `api.dominio.com` (Vercel + Render con dominio propio).
2. **Proxy same-origin en Vercel:** reescribir `/api/*` hacia Render para que el navegador vea un único origen.

No cambiar a `SameSite=None` sin nueva aprobación, porque modifica D-026 y amplía la exposición CSRF. Verificar el flujo real en navegador tras desplegar (la verificación por HTTP no evalúa SameSite).
