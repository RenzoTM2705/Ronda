# Acerca de RONDA

RONDA es una aplicación web para organizar intercambios de regalos privados entre personas que se conocen. La V1 está enfocada en **Amigo Secreto**.

## Por qué existe

Coordinar un amigo secreto suele terminar repartido entre hojas de cálculo, mensajes sueltos y recordatorios manuales. Al final, alguien acaba haciendo el sorteo a mano, guardando los resultados en un sitio privado y avisando a cada persona por separado.

RONDA reúne ese proceso en un solo lugar: crear el intercambio, invitar al grupo, recoger preferencias, hacer el sorteo y revelar cada asignación de forma privada. La idea es que organizar un intercambio sea tan agradable como participar en él.

## Qué permite hacer

- **Crear un intercambio** con nombre, descripción, fecha, presupuesto orientativo, reglas y estado de inscripción.
- **Invitar al grupo** mediante un enlace privado, revocable y con fecha de caducidad.
- **Compartir preferencias**: gustos, cosas que evitar, ideas de regalo, tallas y notas.
- **Crear una wishlist** y decidir quién puede verla: solo su dueño, la persona que le regala o todo el grupo.
- **Cerrar inscripciones y realizar el sorteo** cuando el grupo está completo.
- **Revelar la asignación propia** sin exponer la de los demás, ni siquiera al organizador.
- **Eliminar un intercambio** cuando ya no se necesita, borrando también sus datos asociados.
- **Elegir la moneda** del presupuesto y de la wishlist. La moneda por defecto es el sol peruano (`PEN`).

## Cómo se siente

RONDA busca ser elegante, cercana y emocional, sin parecer una herramienta corporativa. La landing presenta el producto, el panel está pensado para gestionar varios intercambios sin ruido y la revelación se vive como un pequeño momento especial, con animación y una alternativa accesible para quien prefiere reducir el movimiento.

## Privacidad por diseño

- Cada participante ve únicamente su propia asignación.
- El organizador no puede consultar las asignaciones individuales.
- Las preferencias son privadas hasta que la persona que regala revela su asignación.
- La wishlist tiene visibilidad elegida por su dueño y es privada por defecto.
- Los enlaces de invitación son privados, caducan y pueden revocarse.
- Las sesiones usan cookies `HttpOnly`, `Secure` y `SameSite=Lax`.

## Estado

RONDA V1 está desplegada en producción:

- **Aplicación:** https://ronda-red-eight.vercel.app
- **API:** https://ronda-pjjo.onrender.com
- **Base de datos:** PostgreSQL en Supabase

La documentación completa del producto, la arquitectura y las decisiones vive en [`docs/`](docs/README.md).

## Para GitHub

Descripción corta sugerida para el apartado **About** del repositorio:

> Organiza intercambios de regalos privados: invita, recoge preferencias, sortea y revela cada asignación de forma segura.

Temas sugeridos: `amigo-secreto`, `intercambio-de-regalos`, `react`, `typescript`, `hono`, `postgresql`, `supabase`.
