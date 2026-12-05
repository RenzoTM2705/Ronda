# RONDA — Documentación

RONDA es una aplicación web para organizar intercambios de regalos privados. La V1 implementa **Amigo Secreto**: crear un intercambio, invitar al grupo, recoger preferencias, sortear y revelar cada asignación de forma privada.

Esta carpeta reúne la documentación de producto, arquitectura, diseño y proceso. El resumen de propósito y alcance está en [`../ABOUT.md`](../ABOUT.md).

## Contenido

- [`../ABOUT.md`](../ABOUT.md) — qué es RONDA, para quién es y qué permite hacer.
- [`../README.md`](../README.md) — presentación del proyecto y puesta en marcha.
- `AGENTS.md` — rol, reglas de trabajo y flujo por tarea.
- `PRD.md` — producto, alcance y requisitos.
- `ARCHITECTURE.md` — modelo de datos, rutas, seguridad y despliegue.
- `DESIGN_SYSTEM.md` — identidad visual, componentes y accesibilidad.
- `CONTEXT.md` — estado operativo actual.
- `MEMORY.md` — contexto estable y decisiones resumidas.
- `DECISIONS.md` — decisiones aprobadas, pendientes y descartadas.
- `TASK.md` — trabajo activo y criterios de aceptación.

## Cómo utilizarlo

1. Usa `docs/` como fuente de verdad del proyecto.
2. Lee en este orden: `AGENTS.md` → `PRD.md` → `CONTEXT.md` → `DECISIONS.md` → `TASK.md` → documento especializado de la tarea.
3. Antes de implementar, confirma el estado real del repositorio y los scripts de `package.json`.
4. Al cerrar una tarea, actualiza `TASK.md`, `CONTEXT.md`, `MEMORY.md` o `DECISIONS.md` solo si corresponde.

## Estado

RONDA V1 está desplegada en producción:

- Aplicación: https://ronda-red-eight.vercel.app
- API: https://ronda-pjjo.onrender.com
- Base de datos: PostgreSQL en Supabase

El flujo principal está implementado: cuentas, intercambios, invitaciones, preferencias, wishlist, sorteo, revelación y eliminación de intercambios. La migración `0004` está aplicada en producción y el valor por defecto de la moneda es `PEN`. Quedan tareas de cierre operativo: revisar visualmente el flujo público y retirar el proyecto Supabase anterior cuando ya no se necesite.

Para el detalle actualizado, consulta [`CONTEXT.md`](CONTEXT.md) y [`TASK.md`](TASK.md).
