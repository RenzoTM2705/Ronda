# DESIGN_SYSTEM — RONDA

## 1. Dirección creativa
RONDA debe sentirse elegante, emocional, cercana y confiable. No debe parecer una herramienta corporativa fría ni una aplicación infantil de temática navideña.

- Landing: narrativa, impacto visual y emoción.
- Dashboard: híbrido, limpio, funcional, con detalles refinados.
- Formularios: claros, breves y guiados.
- Revelación: momento especial, cinematográfico pero controlado.
- Móvil: experiencia prioritaria, no una adaptación secundaria.

## 2. Paleta aprobada

| Token | Valor | Uso |
|---|---|---|
| Background | `#101712` | Fondo principal |
| Surface | `#1D2B22` | Tarjetas y superficies |
| Primary | `#8DAF91` | Acciones principales y estados positivos |
| Accent | `#D5B878` | Detalles especiales, énfasis y revelación |
| Text | `#F1EFE8` | Texto principal |

Crear tokens semánticos derivados para texto secundario, bordes, hover, focus, error, warning y success. Comprobar contraste real; no asumir que cada combinación cumple WCAG AA.

## 3. Tipografía
- Títulos: Space Grotesk o Sora.
- Cuerpo: Inter.
- Detalles técnicos/etiquetas: DM Mono con moderación.
- Verificar licencia, carga y disponibilidad. Usar `font-display: swap` y limitar pesos.
- Mantener jerarquía clara y tamaños fluidos sin exageración.

## 4. Componentes
Definir y reutilizar:
- Button: primary, secondary, ghost, destructive.
- Input, textarea, select y checkbox.
- Card y panel.
- Badge/status.
- Dialog/drawer.
- Toast/feedback.
- Avatar/participant row.
- Empty state.
- Skeleton/loading.
- Navigation y responsive menu.

Cada componente interactivo debe tener estados default, hover, focus-visible, active, disabled y loading cuando corresponda.

Las acciones destructivas, como eliminar un intercambio, usan el variant `destructive`, un texto explícito y una confirmación que explique qué datos se borrarán y que la acción es irreversible. Nunca se ejecutan solo con un clic.

## 5. Dashboard hybrid
- Navegación discreta y comprensible.
- Resumen visual de intercambios activos.
- Tarjetas con jerarquía clara: nombre, estado, fecha y acción principal.
- Separar intercambios organizados de intercambios en los que participa.
- Evitar exceso de widgets, métricas o decoración.
- Usar acentos, bordes, sombras suaves y microinteracciones con moderación.
- Mantener densidad suficiente para gestionar varios intercambios sin saturar.

## 6. Landing
- Explicar rápidamente qué es RONDA y cómo funciona.
- CTA principal inequívoco.
- Mostrar el flujo de tres/cuatro pasos.
- Usar movimiento para reforzar el concepto de encuentro, invitación y secreto.
- El modelo 3D es opcional hasta validar rendimiento y valor.
- No utilizar claims, testimonios ni métricas inventadas.

## 7. Revelación 3D
- Animación CSS 3D con perspectiva, giro de tarjeta y transición de opacidad.
- Fallback sin movimiento cuando `prefers-reduced-motion` está activo.
- No bloquear la app con recursos externos.
- No mostrar información de destinatario antes de la acción explícita de revelar.
- El dato se solicita al servidor solo para el participante autenticado.
- Respetar `prefers-reduced-motion`, teclado y lectores de pantalla.
- La animación nunca es el mecanismo de seguridad: la autorización ocurre en servidor.

## 8. Movimiento
- Animar para feedback, transición o continuidad, no por decoración.
- Duraciones y curvas coherentes.
- Evitar rebotes excesivos y animaciones que retrasen tareas.
- No animar elementos mientras el usuario escribe o interactúa de forma precisa.
- Reducir o eliminar movimiento si `prefers-reduced-motion`.
- Probar rendimiento en móvil de gama media.

## 9. Accesibilidad y responsive
- Objetivo WCAG 2.2 AA.
- Foco visible, navegación por teclado, labels y mensajes accesibles.
- Contraste comprobado.
- Targets táctiles cómodos.
- Evitar depender solo del color.
- Probar al menos móvil estrecho, móvil estándar, tablet y escritorio.
- Sin overflow horizontal.
