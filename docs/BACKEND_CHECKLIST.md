# BACKEND_CHECKLIST.md

> Aplicar cuando exista servidor, API o base de datos. Marcar N/A con motivo; no declarar verificado algo no probado.

## API y autorización
- [ ] Contratos documentados: método, ruta, request/response y errores.
- [x] Validación server-side de tipos, formatos, límites y campos permitidos (Zod + Better Auth).
- [ ] Autorización por recurso en servidor (pendiente en fases 3–5).
- [x] Errores consistentes sin stack traces ni datos sensibles.
- [ ] Paginación y límites en listados.
- [ ] Idempotencia/protección ante doble ejecución en operaciones sensibles.
- [x] Solo devolver campos necesarios.

## Base de datos
- [x] Migraciones versionadas, pequeñas y reversibles cuando sea viable (`server/migrations`).
- [x] PK, FK, UNIQUE, NOT NULL y CHECK adecuados (esquema de auth).
- [x] Índices según consultas reales (sesión por usuario, cuenta por proveedor, verificación por identificador).
- [ ] RLS habilitada y probada para tablas accesibles desde cliente.
- [ ] Seeds separados de datos reales.
- [ ] Backup y restauración evaluados antes de producción.

## RONDA — pruebas específicas
- [ ] Un usuario no puede unirse dos veces al mismo intercambio.
- [ ] Invitación revocada/expirada no permite incorporarse.
- [ ] Un participante no puede modificar preferencias de otro.
- [ ] Organizador no puede consultar asignaciones individuales por API, SQL expuesto o rutas alternativas.
- [ ] Participante A no puede consultar asignación de B cambiando IDs.
- [ ] El endpoint de revelación devuelve únicamente la asignación del usuario autenticado.
- [ ] El sorteo no permite autoasignación.
- [ ] Cada destinatario aparece exactamente una vez.
- [ ] El sorteo se guarda atómicamente.
- [ ] Doble solicitud no genera dos sorteos incompatibles.
- [ ] Logs y errores no revelan asignaciones ni tokens.
- [ ] Política de re-sorteo probada y documentada.

## Fiabilidad
- [x] Health check (`/health` y `/health/db`).
- [ ] Logging estructurado sin secretos/PII innecesaria (logs básicos de Hono; sin cuerpos).
- [ ] Timeouts y manejo de fallos externos.
- [x] Rate limiting en login, registro y endpoints de auth (in-memory, single instance).
- [x] Variables documentadas y validadas al iniciar (`server/src/env.ts`).
- [x] Tests de caso feliz, inválido, sin autenticación y límites (`pnpm api:smoke`).
