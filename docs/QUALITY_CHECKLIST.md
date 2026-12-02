# QUALITY_CHECKLIST.md — RONDA

## Funcionalidad
- [x] Rutas y navegación funcionan (`/`, `/login`, `/register`, `/dashboard`, 404).
- [x] Botones y enlaces tienen acciones reales (auth).
- [x] Formularios validan y muestran errores globales.
- [x] Loading, vacío, error, éxito y disabled implementados.
- [x] Se evita doble envío.
- [x] 404 y retorno funcionan.
- [x] No hay contenido ficticio presentado como real.

## Flujos RONDA
- [x] Registro/login y cierre de sesión.
- [x] Landing pública responsive.
- [x] Dashboard protegido con estado vacío.
- [x] Crear y editar intercambio.
- [x] Copiar/compartir invitación.
- [x] Revocar invitación.
- [x] Incorporar participante.
- [x] Completar preferencias.
- [x] Crear, editar y eliminar elementos de wishlist con visibilidad controlada.
- [ ] Cerrar inscripciones manualmente.
- [ ] Ejecutar sorteo manual.
- [ ] Consultar revelación propia.
- [ ] Comprobar que organizador y participantes no pueden consultar resultados ajenos.

## Diseño y responsive
- [ ] Sigue `docs/DESIGN_SYSTEM.md`.
- [ ] Landing, dashboard y revelación tienen jerarquía coherente.
- [ ] Móvil, tablet y escritorio probados.
- [ ] Sin overflow ni contenido cortado.
- [ ] Skeletons y feedback adecuados.
- [ ] Recursos optimizados y carga diferida donde convenga.

## Accesibilidad
- [ ] Navegación por teclado y foco visible.
- [ ] HTML semántico.
- [ ] Inputs con labels y errores accesibles.
- [ ] Contraste suficiente, objetivo WCAG 2.2 AA.
- [ ] Alt útil y decorativos con alt vacío.
- [ ] No depender solo del color.
- [ ] `prefers-reduced-motion`.
- [ ] 3D con alternativa accesible.

## Calidad técnica
- [x] Lint/typecheck/tests/build ejecutados.
- [x] Consola sin errores relevantes (auth probada por HTTP).
- [ ] Requests sin fallos inesperados (verificar en navegador).
- [x] Sin secretos en bundle/repositorio.
- [x] No se añadieron dependencias no aprobadas (Better Auth, Drizzle, postgres).
- [x] Diff revisado.
