# RONDA — Documentación

Documentación de producto, arquitectura y proceso para RONDA V1.

## Contenido
- Instrucciones de agente y colaboración (`AGENTS.md`).
- Brief, contexto, memoria y decisiones.
- PRD, arquitectura, diseño y roadmap.
- Checklists de backend, seguridad, calidad y lanzamiento.

## Cómo utilizarlo
1. Usa `docs/` como fuente de verdad del proyecto.
2. Lee en este orden: `AGENTS.md` → `PROJECT_BRIEF.md` → `CONTEXT.md` → `DECISIONS.md` → `TASK.md` → documento especializado de la tarea.
3. Antes de implementar, confirma el estado real del repositorio y los scripts de `package.json`.
4. Al cerrar una tarea, actualiza `TASK.md`, `CONTEXT.md`, `MEMORY.md` o `DECISIONS.md` solo si corresponde.

## Nota
El código ya incluye backend, base de datos y autenticación (Fase 1). El despliegue a Supabase/Render/Vercel sigue pendiente y requiere aprobación explícita (Fase 7).
