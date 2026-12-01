# Guía de documentación y contexto para DeepSeek Web

## Objetivo
Reducir repetición y consumo de contexto sin perder continuidad. Estos documentos son la fuente de verdad del proyecto.

## Qué adjuntar en cada tarea
- Inicio/auditoría: `AGENTS.md`, `PROJECT_BRIEF.md`, `CONTEXT.md`, `DECISIONS.md`, `TASK.md` y documentos especializados necesarios.
- Tarea frontend: `AGENTS.md`, `CONTEXT.md`, `TASK.md`, `docs/DESIGN_SYSTEM.md` y sección relevante del PRD.
- Tarea backend: `AGENTS.md`, `CONTEXT.md`, `TASK.md`, `docs/ARCHITECTURE.md`, `docs/PRD.md`, `BACKEND_CHECKLIST.md`, `SECURITY_CHECKLIST.md`.
- QA: `AGENTS.md`, `CONTEXT.md`, `TASK.md`, checklists pertinentes y archivos afectados.

No adjuntar todos los documentos en cada conversación si no son necesarios.

## Cierre de conversación
Pedir al agente:
1. Actualizar `TASK.md` con estado y siguiente tarea.
2. Actualizar `CONTEXT.md` solo si cambió el estado estructural.
3. Registrar decisiones nuevas en `DECISIONS.md` con estado.
4. Añadir a `MEMORY.md` solo restricciones/decisiones estables.
5. Entregar resumen de archivos cambiados, pruebas y pendientes.

## Control de tokens
- No pedir que vuelva a imprimir documentos que no cambiaron.
- Pedir diffs o secciones modificadas.
- Una tarea por conversación cuando sea extensa.
- No pegar logs completos salvo que sean necesarios; resumir errores y adjuntar fragmento relevante.
- Mantener `CONTEXT.md` corto.
- No repetir en prompt reglas ya contenidas en `AGENTS.md`; indicar que las siga.

## Importante
DeepSeek Web puede no tener acceso a archivos locales del equipo ni persistirlos automáticamente. Adjunta los documentos necesarios y guarda las versiones actualizadas en el repositorio o en tu carpeta de proyecto. No asumir que una actualización en la respuesta modifica el archivo local.
