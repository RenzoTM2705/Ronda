# SECURITY_CHECKLIST.md — RONDA

> Estado Fases 1–4 (local): auth, cookies, CORS, validación de entorno, rate limiting, autorización de eventos y visibilidad de wishlist probados. Pendiente para producción: HTTPS real, CSP, RLS y backups (Fase 7).

## Secretos y configuración
- [x] `.env*` local ignorado; `.env.example` solo contiene nombres y placeholders.
- [x] No hay service-role keys, secretos ni tokens en frontend.
- [x] Variables públicas se consideran visibles.
- [ ] Secretos expuestos anteriormente se rotan; no basta con borrarlos del último commit.

## Autenticación
- [x] Solución username/password sin correo validada y aprobada (D-027, D-028).
- [x] Hash de contraseñas mediante librería mantenida y algoritmo apropiado (Better Auth, scrypt).
- [x] Sesiones seguras, expirables y revocables.
- [x] Protección contra fuerza bruta y credential stuffing (rate limiting por ruta).
- [ ] Protección contra enumeración de usuarios (el registro revela disponibilidad del username; mitigado por rate limit).
- [ ] Recuperación de cuenta sin email: **N/A en V1** (D-024).
- [x] Cookies Secure (producción), HttpOnly y SameSite=Lax.
- [x] No usar emails ficticios, contraseñas en texto plano ni hashes caseros.

## Invitaciones y enlaces
- [x] Invitación de evento no equivale a credencial de cuenta.
- [x] Tokens criptográficamente aleatorios.
- [x] Solo hash del token almacenado cuando corresponda.
- [x] Alcance mínimo, expiración y revocación.
- [ ] Uso limitado/consumible si el flujo lo requiere.
- [ ] No registrar tokens en logs ni analytics.
- [ ] HTTPS y protección contra filtración por referer.

## Datos y permisos
- [x] Validación y autorización server-side (auth, eventos, invitaciones, preferencias y wishlist).
- [x] RLS habilitada y probada donde aplique (`draws` y `gift_assignments`; el resto de tablas solo se accede desde el backend con credenciales privilegiadas).
- [x] Mínimo privilegio (sin claves privilegiadas en frontend).
- [x] IDs no sustituyen autorización (probado con IDs ajenos en Fases 3–5).
- [x] Wishlist accesible solo para su dueño o cuando la visibilidad elegida lo permite.
- [x] Campos editables permitidos explícitamente (registro: username, name, password).
- [x] No devolver información privada innecesaria en auth.

## Privacidad crítica de Amigo Secreto
- [x] Organizador no obtiene asignaciones individuales.
- [ ] Participante solo obtiene su propia asignación (ruta de revelación en Fase 6).
- [x] Las asignaciones no se descargan todas al frontend.
- [x] No se exponen en payloads del dashboard, logs, errores, cachés ni telemetría.
- [ ] La animación de revelación no constituye control de acceso (Fase 6).
- [x] Pruebas negativas de autorización automatizadas (smoke de sorteo).

## Entradas y abuso
- [x] Límites de longitud y validación de todos los campos (Zod + body limit 32 KB).
- [x] Rate limiting en login y registro (in-memory; pendiente sorteo/invitaciones).
- [x] Errores no revelan stack traces ni internals.
- [x] Logs sin contraseñas, tokens ni cuerpos de solicitud.

## Transporte y lanzamiento
- [ ] HTTPS forzado (validado en configuración; verificar en despliegue).
- [ ] Headers de seguridad y CSP revisados (`secureHeaders` activo; CSP pendiente en frontend).
- [x] CORS restringido con orígenes explícitos y `credentials: true`.
- [ ] Cookies `SameSite=Lax` verificadas en navegador con frontend y API desplegados (requiere mismo sitio o proxy same-origin; ver ARCHITECTURE §9).
- [ ] Dependencias auditadas.
- [ ] Backups y plan de rollback revisados.

## Revisión humana
- [ ] Autenticación, permisos y políticas de privacidad revisados antes de producción.
- [ ] No prometer seguridad absoluta ni cumplimiento legal automático.
