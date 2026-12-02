# ROADMAP — RONDA V1

> Orden sugerido para una entrega acelerada. No es una garantía temporal. La seguridad y los flujos críticos no se recortan para cumplir una fecha.

## Fase 0 — Preparación
- **0a. Cierre documental (hecho):** incoherencias corregidas, decisiones P-003/P-005/P-007/P-008/P-009/P-010 cerradas, P-002 condicionada.
- **0b. Creación de repo:** inicializar Git, `package.json`, lockfile pnpm, estructura `src/`, `.gitignore`, `.env.example`, `docs/`. Gate: `pnpm install` + `pnpm dev` + `pnpm build` funcionan en local.
- **0c. Prueba técnica de auth:** A (Better Auth + username) vs B (auth propia), con evidencia. Gate: recomendación razonada para P-001.
- Confirmar stack y plan de datos.

**Gate:** no iniciar auth ni sorteo hasta cerrar P-001 y P-006.

## Fase 1 — Fundaciones
- Configurar estructura real del proyecto.
- Tokens visuales y componentes base.
- Configurar conexión segura a backend.
- Esquema inicial y migraciones revisadas.
- Sesiones/autenticación una vez aprobadas.

**Gate:** build funcional, auth probada y secretos protegidos.

## Fase 2 — Landing y dashboard
- Landing responsive.
- Registro/login.
- Dashboard vacío y con datos reales.
- Navegación y estados de carga/error/vacío.

**Gate:** rutas principales navegables y responsive.

## Fase 3 — Intercambios e invitaciones
- Crear/editar intercambio.
- Generar, compartir y revocar invitación.
- Incorporación de participantes.
- Estados de inscripción.

**Gate:** prueba completa desde cuenta organizadora y cuenta invitada.

## Fase 4 — Preferencias
- Preferencias por intercambio.
- Wishlist (requisito V1 — D-017).
- Visibilidad y validación de datos.

**Gate:** cada participante solo edita/consulta lo permitido.

**Estado:** completada en local (2026-12-01); smoke de autorización y visibilidad verde. Pendiente revisión visual.

## Fase 5 — Sorteo seguro
- Cerrar inscripciones manualmente.
- Algoritmo server-side.
- Restricciones y validación.
- Persistencia atómica.
- Protección contra doble ejecución.
- Pruebas de autorización y privacidad.

**Gate bloqueante:** no revelar ni desplegar si el organizador puede obtener asignaciones o si un participante puede consultar la de otro.

**Estado:** completada en local (2026-12-01); sorteo atómico, idempotencia, bloqueo tras revelación y smoke de privacidad verdes. Pendiente revisión visual.

## Fase 6 — Revelación y pulido frontend
- Experiencia de revelación.
- 3D incluido en V1 (D-018) con fallback 2D obligatorio y gate de rendimiento medido en móvil de gama media.
- Fallback 2D.
- Motion, microinteracciones y reduced motion.
- Estados y detalles responsive.

**Gate:** la experiencia funciona incluso si falla/carga lento el 3D.

## Fase 7 — QA y despliegue
- Checklists funcional, seguridad, accesibilidad y SEO.
- Pruebas con varias cuentas.
- Variables de entorno y dominio.
- Build de producción.
- Aprobación explícita antes de publicar.

## Priorización si el tiempo es insuficiente
1. Autenticación y permisos seguros.
2. Crear intercambio e invitar.
3. Incorporar participantes y preferencias.
4. Sorteo correcto y privado.
5. Revelación funcional.
6. Responsive y estabilidad.
7. Refinamiento visual.
8. 3D avanzado y wishlist.

Reducir primero extras visuales o wishlist; nunca rebajar seguridad, privacidad ni integridad del sorteo.
