# Responsabilidades de goa-front

Angular presenta la información, recoge decisiones del usuario y comunica el resultado. Cada microservicio decide qué operaciones son válidas y calcula sus efectos. La misma operación debe producir el mismo resultado desde cualquier pantalla o cliente de la API.

## Antes de programar

1. Lee ARCHITECTURE.md y localiza el formulario, el servicio Angular, el contrato HTTP y el caso de uso del backend que ya resuelven la operación. En ese documento, «features — Lógica de negocio» significa interfaz organizada por área funcional. Las reglas del dominio pertenecen al backend.
2. Identifica qué dato introduce el usuario, qué dato propone el servidor y qué dato calcula o comprueba el dominio. Si una decisión cambia un importe, permiso, estado, documento o condición contractual, busca su implementación en el servicio responsable.
3. Reutiliza el flujo existente. Para precargar datos, pasa los valores iniciales al mismo formulario. Evita modos por procedencia, campos con dos significados y cambios de textos o botones ajenos al encargo. Si falta información, revisa primero el contrato existente y justifica cualquier ampliación mínima compatible.

## Límites de las capas

- Páginas, diálogos y plantillas gestionan navegación, edición, carga, confirmación, errores, formato y validación inmediata. Pueden deshabilitar acciones según los permisos y estados recibidos. El servidor debe volver a comprobarlos al ejecutar la operación.
- Los servicios de una funcionalidad encapsulan las llamadas HTTP y adaptan la representación. Los modelos TypeScript describen el contrato. Mover una regla de un componente a un servicio, pipe, guard, helper o modelo Angular sigue dejando la regla en el navegador.
- core contiene infraestructura transversal. shared contiene controles genéricos independientes del despacho. features/shared reúne componentes y contratos de interfaz compartidos entre funcionalidades. Respeta las direcciones de dependencia de ARCHITECTURE.md.
- Mantén en la interfaz los filtros iniciales y el formato de moneda o fecha. Solicita al backend los valores de negocio predeterminados, resultados fiscales, distribuciones, redondeos y transiciones. Si se necesita una vista previa, reutiliza el cálculo del servidor.
- Una operación de negocio con varias escrituras debe coordinarla el microservicio responsable. Evita encadenar desde Angular guardados cuya validez dependa de que todos terminen.

## Ejemplos de aplicación

- En una consulta, Billing prepara cliente, fecha de operación, concepto editable e importe con su significado fiscal. Angular abre el formulario de factura y muestra los datos. Billing valida el ingreso y decide cuándo marcarlo como facturado.
- Billing calcula los repartos, el desglose de gastos, las retenciones y los resultados de los modelos 130 y 303. Angular puede mostrar un aviso inmediato si el reparto introducido es incompleto.
- Engagement determina si un documento admite cambios o firma. CRM decide las condiciones de asignación y cierre de tareas. User decide los roles y usos permitidos de los enlaces. La visibilidad de un botón nunca concede permiso.

## Comprobación antes de entregar

- Revisa el diff buscando constantes de negocio, cálculos, decisiones por origen y escrituras encadenadas. Comprueba también el flujo anterior y la llamada directa al backend cuando cambie una regla.
- Para cambios de Angular ejecuta npm run build-prod y las pruebas pertinentes disponibles. Verifica los datos enviados y recibidos y el comportamiento ante rechazo del servidor.
- Indica qué regla queda en qué servicio, qué se ha reutilizado y qué se ha verificado. Si falta acceso al backend, señala la dependencia pendiente en lugar de implementar una regla provisional en Angular. Limita la intervención al alcance solicitado.
