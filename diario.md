# Diario de desarrollo

Borrador preparado con ayuda de Claude (IA): los pasos 2 a 8 se pidieron juntos.
Revisa el código y completa la última columna con lo que entiendas, pruebes y cambies tú.

| Paso | Qué pedí (resumen) | Qué generó | Qué había que vigilar | Qué cambié y por qué (completar) |
|---|---|---|---|---|
| 1 | Interfaz según el PDF | Catálogo, carrito vacío y formulario | Todos los controles con `name` y `label` | |
| 2 | Todos los pasos de la tarea | Un manejador de `click` en el catálogo y un array `carrito` | `data-precio` es texto: se usa `Number()` | |
| 3 | (mismo encargo) | `pintarCarrito()` y un manejador en la lista | Al repintar se perdía el foco del botón: se devuelve | |
| 4 | (mismo encargo) | `submit`, `preventDefault`, `FormData` y resumen | La provincia usa el texto de la opción, no el `value` | |
| 5 | (mismo encargo) | Filtros con `input`, casilla con `change` | Se quitó `maxlength` donde cortaba el texto pegado. El cursor salta al final si editas en medio de la tarjeta | |
| 6 | (mismo encargo) | `validar()` devuelve la lista de errores | Con «Pagar» desactivado hay que marcar las condiciones para ver el resto de errores. El radio viene sin marcar para poder validarlo | |
| 7 | (mismo encargo) | Patrones y letra del DNI (resto de 23) | Se añadió `novalidate` para que mande la validación propia | |
| 8 | (mismo encargo) | `localStorage` y confirmación | La tarjeta nunca se guarda | |
