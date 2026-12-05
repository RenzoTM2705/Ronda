# PRD — RONDA V1: Amigo Secreto

**Versión:** 1.0  
**Estado:** requisitos funcionales acordados; detalles técnicos pendientes de validación.

## 1. Visión
RONDA ayuda a organizar intercambios privados de Amigo Secreto desde la invitación hasta la revelación. La V1 demuestra una experiencia completa y confiable; la arquitectura deja espacio para módulos futuros sin implementarlos ahora.

## 2. Objetivos
- Reducir la coordinación manual del intercambio.
- Facilitar la incorporación de participantes desde un enlace.
- Recopilar preferencias útiles para regalar.
- Realizar un sorteo correcto, privado y auditable.
- Ofrecer una experiencia memorable y sencilla en móvil y escritorio.

## 3. Roles y permisos

### Usuario
Cuenta global que puede organizar y participar en varios intercambios.

### Organizador
Puede crear/configurar el intercambio, gestionar participantes, cerrar inscripciones, ejecutar el sorteo y eliminar el intercambio cuando ya no se necesita. No puede consultar asignaciones individuales, ni directa ni indirectamente.

### Participante
Puede ver información pública del intercambio, actualizar sus datos y preferencias dentro de los límites establecidos, y consultar únicamente su propia asignación una vez habilitada la revelación.

La autorización debe aplicarse en servidor y base de datos; ocultar elementos de interfaz no es control de seguridad.

## 4. Flujos principales

### 4.1 Cuenta
- Crear cuenta sin requerir correo electrónico.
- Iniciar/cerrar sesión.
- Mantener cuenta reutilizable entre intercambios.
- Definir recuperación de cuenta segura sin correo antes de lanzar.
- No implementar acceso con credenciales inventadas ni contraseñas compartidas.

### 4.2 Crear intercambio
El organizador crea un intercambio con, como mínimo:
- Nombre del intercambio.
- Descripción opcional.
- Fecha del evento opcional.
- Presupuesto orientativo opcional.
- Reglas o notas opcionales.
- Estado inicial.
- Parámetros de participación y sorteo que estén aprobados.

El sistema valida campos, permisos y consistencia en servidor.

El organizador puede **eliminar el intercambio**. La acción borra también participantes, invitaciones, preferencias, wishlists, sorteo y asignaciones; la interfaz debe pedir confirmación explícita y advertir de que es irreversible.

### 4.3 Invitación
- Generar enlace de invitación único y revocable.
- El enlace invita a un intercambio; no debe convertirse automáticamente en acceso total a la cuenta.
- Permitir copiar y compartir el enlace.
- Mostrar estado de invitación y participantes incorporados.
- El organizador puede revocar/regenerar el enlace.
- No exponer tokens internos ni información privada.
- El organizador **puede** participar en su propio intercambio, sujeto a las reglas del evento (D-015). La regla se valida en servidor; no se permite autoasignación.

### 4.4 Incorporación
- El invitado abre el enlace.
- Inicia sesión o crea una cuenta.
- Se incorpora al intercambio si las inscripciones están abiertas y cumple las reglas.
- Se evita duplicar la participación de una misma cuenta en el mismo intercambio.
- Se muestra confirmación y estado de inscripción.

### 4.5 Preferencias por intercambio
Cada participante completa preferencias propias del intercambio:
- Gustos/intereses.
- Categorías que le gustan o prefiere evitar.
- Ideas de regalo.
- Wishlist opcional.
- Información de talla u otros datos solo si el intercambio lo requiere y el usuario decide compartirlos.

Recopilar el mínimo de información necesaria. Definir límites de caracteres y visibilidad.

### 4.6 Cierre y sorteo
- El organizador cierra manualmente las inscripciones.
- El organizador ejecuta manualmente el sorteo.
- El servidor valida participantes y restricciones.
- Cada participante recibe exactamente un destinatario distinto de sí mismo.
- Cada destinatario aparece exactamente una vez.
- No se puede ejecutar un sorteo inválido ni consultar resultados desde el rol de organizador.
- La operación debe ser atómica: no dejar asignaciones parciales.
- Si no existe solución por restricciones, explicar el problema sin revelar asignaciones.
- Política de re-sorteo (D-016): permitido antes de la revelación (estado `drawn` sin revelaciones); prohibido después de la primera revelación. Idempotente por `draw_id`; nunca sobrescribe silenciosamente un sorteo revelado.

### 4.7 Revelación
- Cada participante puede consultar solo su propio destinatario.
- El resultado se obtiene mediante operación autorizada server-side.
- No enviar al navegador todas las asignaciones para luego ocultarlas.
- No incluir asignaciones en payloads del dashboard del organizador, logs, analytics, cachés o errores.
- Experiencia visual animada/3D con alternativa accesible y ligera.
- La animación no debe revelar el nombre antes de que el usuario lo solicite.

### 4.8 Wishlist (requisito V1 — D-017)
Requisito de V1:
- Crear, editar y eliminar elementos.
- Visibilidad controlada para la persona que regala al participante.
- El usuario controla qué comparte.
- No permitir que la wishlist exponga información privada a todo el grupo por defecto.

## 5. Estados sugeridos
Intercambio: `draft`, `open`, `closed`, `drawn`, `completed`, `cancelled`.
Validar transiciones en servidor. No permitir operaciones incompatibles con el estado.

## 6. Criterios de aceptación esenciales
- Una cuenta puede organizar y participar en distintos intercambios.
- Un usuario no puede duplicar participación en un mismo intercambio.
- Invitaciones pueden revocarse y expirar.
- Solo participantes autorizados acceden a la información del intercambio.
- El cierre de inscripciones es explícito.
- El sorteo cumple las restricciones y se guarda de forma atómica.
- El organizador no puede obtener asignaciones individuales por UI, API o consultas directas.
- Un participante no puede consultar asignaciones de otros.
- La app funciona en móvil, tablet y escritorio.
- Formularios tienen validación, loading, error y éxito.
- Landing y páginas públicas tienen metadatos correctos; páginas privadas no se indexan.
- El organizador puede participar en su propio intercambio si el evento lo permite, sin autoasignación (D-015).
- El re-sorteo respeta D-016: permitido antes de revelación, prohibido después, idempotente.
- La wishlist está disponible y su visibilidad la controla el usuario (D-017).
- Solo el organizador puede eliminar un intercambio, con confirmación explícita y borrado en cascada (D-031).
- La moneda por defecto es `PEN`; los intercambios existentes conservan la suya (D-032).

## 7. Fuera de alcance
IA, Spotify, otros módulos de eventos, pagos, chat, aplicación nativa y analítica no esencial.

## 8. Métricas de validación manual
- Un organizador puede crear y compartir un intercambio sin ayuda.
- Un invitado puede incorporarse desde móvil.
- Todos completan preferencias.
- El sorteo termina sin autoasignaciones ni destinatarios duplicados.
- Cada participante ve solo su resultado.
- Ninguna prueba de autorización permite al organizador o a otro participante consultar asignaciones ajenas.
 