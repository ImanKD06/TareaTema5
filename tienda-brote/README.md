# 🌿 Brote · Mini tienda online

Tienda de plantas con catálogo, carrito y pago simulado. HTML, CSS y JavaScript, sin servidor.

## Cómo usarla
Abre `index.html` en el navegador. No hay que instalar nada.

## Archivos
| Archivo | Contenido |
|---|---|
| `index.html` | Catálogo, carrito y formulario |
| `styles.css` | Diseño adaptable a móvil y escritorio |
| `app.js` | Carrito, ayudas, validación y pedido |
| `diario.md` | Diario de desarrollo |

## Funciones
- Añadir, sumar, restar y eliminar productos (delegación de eventos).
- Gastos de envío según la opción elegida.
- Tarjeta agrupada de 4 en 4 y barra automática en la caducidad.
- Errores junto a cada campo y foco en el primero.
- El carrito se guarda en `localStorage`. Los datos de la tarjeta no se guardan.

## Casos de prueba de los patrones
| Campo | Válido | No válido |
|---|---|---|
| Nombre | `José Peña` | `Ana3`, vacío |
| Email | `a@b.es` | `a@b`, `a b@c.es` |
| Móvil | `600123123` | `912345678`, `60012312` |
| DNI | `12345678Z` | `12345678A`, `1234567Z` |
| Código postal | `46001` | `4600`, `46A01` |
| Tarjeta | `4111 1111 1111 1111` | `4111 1111` |
| Caducidad (en diciembre de 2026) | `12/26`, `01/28` | `13/27`, `11/26` |
| CVV | `123` | `12` |
