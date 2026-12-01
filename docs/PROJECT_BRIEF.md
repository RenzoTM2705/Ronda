# PROJECT_BRIEF.md — RONDA

## Resumen
- **Nombre:** RONDA
- **Descriptor:** Plataforma para crear y compartir experiencias.
- **Frase de marca:** «Cada encuentro tiene su historia.»
- **Tipo:** Aplicación web responsive, mobile-first.
- **Primera experiencia:** Amigo Secreto.
- **Visión:** Plataforma modular que en el futuro podrá gestionar otros encuentros y experiencias privadas. Esa expansión no forma parte de la V1.

## Propósito
RONDA permite organizar un intercambio de Amigo Secreto sin depender de cadenas de mensajes desordenadas. El organizador crea un intercambio, invita participantes, recopila preferencias y ejecuta el sorteo. Cada participante descubre únicamente a la persona que le corresponde.

## Audiencia
Personas que organizan intercambios entre amigos, familiares, compañeros de estudio o trabajo. La experiencia debe ser comprensible para usuarios no técnicos y funcionar especialmente bien en móvil.

## Identidad y tono
- Personalidad: elegante, cálida, emocional, cercana y confiable.
- No abusar del inglés en textos de interfaz.
- Evitar una estética infantil o excesivamente navideña: RONDA es la marca paraguas.
- Paleta aprobada:
  - Background: `#101712`
  - Surface: `#1D2B22`
  - Primary: `#8DAF91`
  - Accent: `#D5B878`
  - Text: `#F1EFE8`
- Tipografías propuestas: Space Grotesk o Sora para títulos; Inter para cuerpo; DM Mono para detalles. Verificar disponibilidad/licencias y rendimiento antes de integrar.
- Dirección dashboard: **hybrid** — estructura limpia y funcional con detalles sofisticados, tarjetas expresivas y animaciones puntuales.
- Landing y revelación pueden ser más emocionales e inmersivas.

## Roles
- **Usuario registrado:** cuenta global reutilizable; puede organizar y participar en distintos intercambios.
- **Organizador:** crea y administra un intercambio, invita y cierra inscripciones, ejecuta sorteo. No puede ver asignaciones individuales.
- **Participante:** se incorpora a un intercambio, completa preferencias y consulta exclusivamente su propia asignación.

Una misma cuenta puede ser organizador y participante en diferentes intercambios, y debe definirse explícitamente si puede participar en el intercambio que organiza.

## Alcance V1 — imprescindible
1. Landing pública de RONDA.
2. Registro e inicio de sesión sin correo electrónico, con solución técnica validada.
3. Cuentas globales reutilizables.
4. Dashboard de intercambios propios y en los que participa.
5. Crear y configurar un intercambio de Amigo Secreto.
6. Enlace de invitación compartible.
7. Incorporación de participantes.
8. Perfil y preferencias específicas por intercambio.
9. Cierre manual de inscripciones.
10. Sorteo manual ejecutado por el organizador, con asignaciones generadas y protegidas en servidor.
11. Revelación privada: cada participante consulta solo su destinatario.
12. Experiencia responsive, accesible y desplegada en producción.
13. Estados de carga, vacío, error y éxito en flujos esenciales.

## Alcance deseable si no pone en riesgo lo imprescindible
- Lista de deseos por intercambio.
- Experiencia de revelación 3D con fallback 2D.
- Microinteracciones y transiciones pulidas.
- Compartir invitación mediante Web Share API y enlaces de mensajería, sin integrar APIs externas innecesarias.

## Fuera de alcance V1
- IA para recomendar regalos.
- Integración con Spotify.
- Otros tipos de eventos (cumpleaños, viajes, reuniones, celebraciones).
- Pagos, suscripciones y monetización.
- Chat interno.
- Aplicación móvil nativa.
- Analítica no esencial.

## Principios de producto
- Privacidad por defecto.
- El organizador no conoce las asignaciones.
- El participante solo conoce su propia asignación.
- Las preferencias se configuran por intercambio, no solo a nivel global.
- Sorteo manual, nunca automático al cerrar inscripciones.
- La simplicidad de uso tiene prioridad sobre añadir opciones.
- No mostrar datos ficticios como si fueran reales.

## Entrega objetivo
V1 desplegada y utilizable para una prueba real. La prioridad visual es alta, pero la seguridad del sorteo, autenticación y permisos no se puede rebajar para cumplir el plazo.
