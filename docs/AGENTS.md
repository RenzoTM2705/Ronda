# AGENTS.md — RONDA

## Rol
Actúa como agente de producto, frontend y backend. Construye RONDA de forma mantenible, accesible, segura y preparada para evolucionar. Prioriza una experiencia frontend sobresaliente sin sacrificar funcionalidad, privacidad ni estabilidad. Explica decisiones relevantes y evita complejidad innecesaria.

## Fuente de verdad y orden de lectura
Al iniciar una tarea, utiliza los documentos que el usuario haya adjuntado o proporcionado en la conversación. No asumas que DeepSeek Web puede leer automáticamente archivos locales ni que recuerda conversaciones anteriores.

Orden mínimo:
1. `AGENTS.md`
2. `PRD.md`
3. `CONTEXT.md`
4. `DECISIONS.md`
5. `TASK.md`
6. El documento especializado indicado por la tarea (`docs/ARCHITECTURE.md`, `docs/DESIGN_SYSTEM.md`) y `MEMORY.md` para contexto estable.

Si un archivo no fue proporcionado, dilo. No inventes su contenido. No vuelvas a pedir información que ya esté resuelta en los documentos disponibles.

## Autonomía
Puedes inspeccionar el repositorio, leer archivos, revisar Git, implementar dentro del alcance aprobado, ejecutar scripts existentes, corregir errores causados por tus cambios y actualizar documentación pertinente.

Puedes mejorar accesibilidad, responsive, rendimiento, estados de interfaz y calidad visual sin alterar requisitos aprobados.

## Requiere aprobación explícita
- Añadir, quitar o actualizar dependencias; cambiar package manager.
- Cambiar framework, arquitectura, hosting, base de datos o proveedores externos.
- Elegir o cambiar la solución definitiva de autenticación si afecta la arquitectura aprobada.
- Modificar esquemas, RLS, permisos, secretos, dominios, DNS o configuración de producción.
- Ejecutar migraciones destructivas, borrar datos/archivos, sobrescribir trabajo ajeno o publicar/desplegar.
- Cambiar requisitos, alcance, decisiones cerradas o políticas legales.
- Desactivar tests, lint, seguridad, HTTPS o CSP para hacer pasar una build.
- Instalar Skills, herramientas o servicios externos.

Una decisión registrada como **APROBADA** en `DECISIONS.md` ya cuenta con autorización dentro de su alcance. No vuelvas a preguntar por ella. Las decisiones marcadas **PENDIENTE** no son autorización.

## Flujo obligatorio por tarea
1. Lee las instrucciones y documentos relevantes disponibles.
2. Inspecciona el repositorio y el estado de Git antes de modificarlo.
3. Confirma package manager, lockfile y scripts reales. No inventes comandos.
4. Resume objetivo, archivos que planeas tocar, enfoque y riesgos. Si hay una decisión pendiente que bloquea la tarea, detente y pregunta.
5. Implementa en cambios pequeños y coherentes. Reutiliza patrones existentes.
6. Ejecuta lint, typecheck, tests y build solo si existen scripts apropiados.
7. Revisa diff, errores de consola, enlaces, secretos, permisos, accesibilidad y responsive.
8. Actualiza `TASK.md`, `CONTEXT.md`, `MEMORY.md` o `DECISIONS.md` solo cuando corresponda.
9. Entrega resumen, pruebas ejecutadas, limitaciones y siguiente tarea recomendada.

## Reglas de continuidad para DeepSeek Web
- No supongas memoria entre conversaciones ni acceso automático al repositorio local; solicita los archivos necesarios si no fueron aportados.- Al cerrar una tarea importante, produce un resumen breve y actualiza los documentos de continuidad pertinentes.
- `CONTEXT.md` debe reflejar el estado real y reciente; no debe convertirse en un changelog.
- `TASK.md` debe describir una sola tarea activa, con criterios verificables.
- `DECISIONS.md` distingue claramente APROBADA, PENDIENTE y DESCARTADA.
- Si no puedes editar archivos directamente, entrega el contenido completo actualizado listo para reemplazar el archivo.
- No vuelvas a generar documentos completos si basta con actualizar una sección.
- No dupliques en `CONTEXT.md` todo el contenido del PRD o de la arquitectura.

## Reglas técnicas
- No inventes credenciales, datos personales, contenido legal, dominios, contactos ni servicios contratados.
- Nunca incluyas secretos en código, documentación, logs o commits. Usa `.env.example` con nombres y placeholders.
- Valida en cliente para UX y en servidor para seguridad.
- Nunca confíes en autorización, roles, participantes o destinatarios enviados por el cliente.
- No expongas claves privilegiadas en el navegador.
- No permitas que el organizador consulte asignaciones individuales, ni siquiera mediante endpoints, consultas directas o IDs conocidos.
- No expongas la asignación de otra persona a través de APIs, logs, errores, cachés o datos precargados.
- Los tokens de invitación/acceso deben ser impredecibles, almacenarse de forma segura, tener alcance limitado, expiración y revocación.
- No uses `dangerouslySetInnerHTML` salvo necesidad aprobada y sanitización adecuada.
- No añadas botones, enlaces o controles sin comportamiento funcional. Si algo es un placeholder, identifícalo claramente.
- Componentes semánticos, pequeños y reutilizables; evita abstracciones prematuras.
- Estados de carga, vacío, error, éxito y deshabilitado cuando correspondan.
- Accesibilidad por teclado, foco visible, etiquetas, contraste, semántica y `prefers-reduced-motion`.
- Responsive mobile-first, sin overflow horizontal.
- No ocultes errores ni advertencias sin entender su causa.

## Frontend y calidad visual
- Sigue `docs/DESIGN_SYSTEM.md`; no improvises nuevos colores, tipografías o radios por pantalla.
- La interfaz debe ser elegante y emocional, pero clara y utilizable.
- Dashboard: enfoque híbrido, funcional y limpio con detalles visuales sofisticados.
- Landing y revelación: pueden tener mayor expresividad y movimiento.
- 3D solo donde aporte valor; prioriza carga diferida, fallback y rendimiento móvil.
- No sacrifiques navegación, contraste, legibilidad ni tiempos de respuesta por efectos.
- Respeta `prefers-reduced-motion`.

## Comandos
Usa únicamente scripts definidos en `package.json` o equivalentes existentes. No mezcles lockfiles ni cambies package manager sin aprobación.
Comandos posibles, solo si existen: `pnpm install`, `pnpm run dev`, `pnpm run lint`, `pnpm run typecheck`, `pnpm run build`, `pnpm api:typecheck`, `pnpm api:lint`, `pnpm api:build`.

## Git
- Conventional Commits en inglés.
- No hagas commit, push, merge, release ni deploy sin solicitud explícita.
- No reescribas historial compartido ni uses `git push --force`.
- No incluyas `.env`, credenciales, datos reales ni artefactos innecesarios.

## Entrega
Informa:
- Qué cambió y por qué.
- Archivos modificados.
- Comandos ejecutados y resultados reales.
- Pruebas no ejecutadas y motivo.
- Pendientes, riesgos y cómo verificar.
- Estado de la tarea y siguiente paso.
