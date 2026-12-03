# RONDA — Documentación

Documentación de producto, arquitectura y proceso para RONDA V1.

## Contenido
- `AGENTS.md` — rol, reglas de trabajo y flujo por tarea.
- `PRD.md` — producto, alcance y requisitos.
- `ARCHITECTURE.md` — modelo de datos, rutas, seguridad y despliegue.
- `DESIGN_SYSTEM.md` — identidad visual, componentes y accesibilidad.
- `CONTEXT.md` — estado operativo actual.
- `MEMORY.md` — contexto estable y decisiones resumidas.
- `DECISIONS.md` — decisiones aprobadas, pendientes y descartadas.
- `TASK.md` — tarea activa y criterios de aceptación.

## Cómo utilizarlo
1. Usa `docs/` como fuente de verdad del proyecto.
2. Lee en este orden: `AGENTS.md` → `PRD.md` → `CONTEXT.md` → `DECISIONS.md` → `TASK.md` → documento especializado de la tarea.
3. Antes de implementar, confirma el estado real del repositorio y los scripts de `package.json`.
4. Al cerrar una tarea, actualiza `TASK.md`, `CONTEXT.md`, `MEMORY.md` o `DECISIONS.md` solo si corresponde.

## Nota
El producto está completo en local: landing, cuentas, dashboard, intercambios, invitaciones, preferencias, wishlist, sorteo y revelación. El despliegue a Supabase/Render/Vercel sigue pendiente y requiere aprobación explícita.
