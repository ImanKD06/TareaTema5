'use strict';

// ===== Elementos de la página =====
const catalogo = document.querySelector('#catalogo');
const listaCarrito = document.querySelector('#lista-carrito');
const form = document.querySelector('#form-pedido');
const resumen = document.querySelector('#resumen');
const btnPagar = document.querySelector('#btn-pagar');

const CLAVE = 'brote-carrito';
const GASTOS = { estandar: 3.95, urgente: 7.95, recogida: 0 };

// El carrito es un array de objetos { id, nombre, precio, cantidad }
let carrito = [];

// ===== Utilidades =====
function euros(numero) {
  return numero.toLocaleString('es-ES', { style: 'currency', currency: 'EUR' });
}

// Crea un elemento con texto. textContent no interpreta HTML, así es seguro.
function crear(etiqueta, texto, clase) {
  const elemento = document.createElement(etiqueta);
  elemento.textContent = texto;
  if (clase) elemento.className = clase;
  return elemento;
}

// Lee los datos de un producto a partir de su botón «Añadir»
function productoDe(boton) {
  return {
    id: boton.dataset.id,
    nombre: boton.closest('.producto').querySelector('h3').textContent,
    precio: Number(boton.dataset.precio) // data- siempre es texto
  };
}

function calcularSubtotal() {
  return carrito.reduce((suma, linea) => suma + linea.precio * linea.cantidad, 0);
}

function calcularEnvio() {
  const elegido = form.querySelector('[name=envio]:checked');
  if (!elegido || carrito.length === 0) return 0;
  return GASTOS[elegido.value];
}

// ===== Paso 2: añadir al carrito (un solo manejador, delegación) =====
catalogo.addEventListener('click', (e) => {
  const boton = e.target.closest('.btn-anadir');
  if (!boton) return;

  const producto = productoDe(boton);
  const linea = carrito.find((l) => l.id === producto.id);

  if (linea) {
    linea.cantidad++;
  } else {
    carrito.push({ ...producto, cantidad: 1 });
  }
  actualizar();
});

// ===== Paso 3: pintar el carrito =====
function botonLinea(texto, accion, linea, descripcion) {
  const boton = crear('button', texto, 'btn-' + accion);
  boton.type = 'button';
  boton.dataset.accion = accion;
  boton.dataset.id = linea.id;
  boton.setAttribute('aria-label', descripcion + ' ' + linea.nombre);
  return boton;
}

// Repinta el carrito entero a partir del array
function pintarCarrito() {
  listaCarrito.textContent = '';

  carrito.forEach((linea) => {
    const li = document.createElement('li');
    const acciones = crear('span', '', 'acciones');
    acciones.append(
      botonLinea('−', 'restar', linea, 'Quitar una unidad de'),
      crear('span', linea.cantidad),
      botonLinea('+', 'sumar', linea, 'Añadir una unidad de')
    );
    li.append(
      crear('span', linea.nombre, 'nombre-linea'),
      acciones,
      crear('strong', euros(linea.precio * linea.cantidad)),
      botonLinea('✕', 'eliminar', linea, 'Eliminar')
    );
    listaCarrito.append(li);
  });

  const unidades = carrito.reduce((suma, l) => suma + l.cantidad, 0);
  document.querySelector('#contador').textContent = unidades;
  document.querySelector('#carrito-vacio').hidden = carrito.length > 0;
  pintarTotales();
}

function pintarTotales() {
  const subtotal = calcularSubtotal();
  const elegido = form.querySelector('[name=envio]:checked');

  document.querySelector('#subtotal').textContent = euros(subtotal);
  document.querySelector('#gastos-envio').textContent =
    elegido ? euros(calcularEnvio()) : 'Elige una opción';
  document.querySelector('#total').textContent = euros(subtotal + calcularEnvio());
}

// Un solo manejador para +, − y eliminar, aunque la lista se repinte
listaCarrito.addEventListener('click', (e) => {
  const boton = e.target.closest('button');
  if (!boton) return;

  const { accion, id } = boton.dataset;
  const linea = carrito.find((l) => l.id === id);

  if (accion === 'sumar') linea.cantidad++;
  if (accion === 'restar') linea.cantidad--;
  if (accion === 'eliminar') linea.cantidad = 0;

  carrito = carrito.filter((l) => l.cantidad > 0);
  actualizar();

  // Al repintar se pierde el foco: lo devolvemos al mismo botón
  const nuevo = listaCarrito.querySelector(`[data-accion="${accion}"][data-id="${id}"]`);
  if (nuevo) nuevo.focus();
});

function actualizar() {
  guardarCarrito();
  pintarCarrito();
  if (carrito.length > 0) borrarError('carrito');
}

// ===== Paso 8: localStorage (solo el carrito, nunca la tarjeta) =====
function guardarCarrito() {
  try {
    localStorage.setItem(CLAVE, JSON.stringify(carrito));
  } catch (error) {
    // Si el navegador lo bloquea, la tienda sigue funcionando
  }
}

function recuperarCarrito() {
  try {
    const guardado = JSON.parse(localStorage.getItem(CLAVE)) || [];
    guardado.forEach(({ id, cantidad }) => {
      // Nombre y precio se leen del catálogo, no de lo guardado
      const boton = catalogo.querySelector(`.btn-anadir[data-id="${Number(id)}"]`);
      if (boton && Number.isInteger(cantidad) && cantidad > 0) {
        carrito.push({ ...productoDe(boton), cantidad });
      }
    });
  } catch (error) {
    carrito = [];
  }
}

// ===== Paso 5: ayudas mientras se escribe =====
const soloDigitos = (texto) => texto.replace(/\D/g, '');

// El evento input cubre teclado, pegar y autocompletar
form.tarjeta.addEventListener('input', () => {
  const digitos = soloDigitos(form.tarjeta.value).slice(0, 16);
  form.tarjeta.value = digitos.replace(/(\d{4})(?=\d)/g, '$1 ');
});

form.caducidad.addEventListener('input', () => {
  // Si llega MM/AAAA (autocompletar o pegar), nos quedamos con AA
  const texto = form.caducidad.value.replace(/^(\d{2})\s*\/\s*20(\d{2})$/, '$1$2');
  const d = soloDigitos(texto).slice(0, 4);
  form.caducidad.value = d.length > 2 ? d.slice(0, 2) + '/' + d.slice(2) : d;
});

form.cvv.addEventListener('input', () => {
  form.cvv.value = soloDigitos(form.cvv.value).slice(0, 3);
});

form.movil.addEventListener('input', () => {
  let d = soloDigitos(form.movil.value);
  if (d.length > 9 && d.startsWith('34')) d = d.slice(2); // quita el prefijo +34
  form.movil.value = d.slice(0, 9);
});

function pintarContadorNotas() {
  document.querySelector('#num-caracteres').textContent = form.notas.value.length;
}
form.notas.addEventListener('input', pintarContadorNotas);

form.condiciones.addEventListener('change', () => {
  btnPagar.disabled = !form.condiciones.checked;
});

// Paso 4: los gastos de envío se recalculan al cambiar de opción
form.addEventListener('change', (e) => {
  if (e.target.name === 'envio') pintarTotales();
});

// ===== Pasos 6 y 7: validación =====
const PATRONES = {
  nombre: /^[a-záàéèíïóòúüñç]+( [a-záàéèíïóòúüñç]+)*$/i,
  email: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/,
  movil: /^[67]\d{8}$/,
  dni: /^(\d{8})([A-Z])$/,
  cp: /^\d{5}$/,
  tarjeta: /^\d{16}$/,
  caducidad: /^(0[1-9]|1[0-2])\/(\d{2})$/,
  cvv: /^\d{3}$/
};

function dniValido(dni) {
  const partes = dni.toUpperCase().match(PATRONES.dni);
  if (!partes) return false;
  const [, numero, letra] = partes;
  return 'TRWAGMYFPDXBNJZSQVHLCKE'[Number(numero) % 23] === letra;
}

function caducidadVencida(texto) {
  const [, mes, anio] = texto.match(PATRONES.caducidad);
  // Vale hasta el final del mes: comparamos con el día 1 del mes siguiente
  // (en Date los meses empiezan en 0, así que «mes» ya es el siguiente)
  return new Date(2000 + Number(anio), Number(mes), 1) <= new Date();
}

// Devuelve la lista de errores [{ campo, mensaje }], en el orden del formulario
function validar() {
  const errores = [];
  const error = (campo, mensaje) => errores.push({ campo, mensaje });
  const valor = (campo) => form.elements[campo].value.trim();

  const nombre = valor('nombre').replace(/\s+/g, ' ');
  if (!PATRONES.nombre.test(nombre)) error('nombre', 'Escribe tu nombre (solo letras y espacios).');
  if (!PATRONES.email.test(valor('email'))) error('email', 'Escribe un email válido.');
  if (!PATRONES.movil.test(valor('movil'))) error('movil', 'Móvil de 9 dígitos que empiece por 6 o 7.');
  if (!dniValido(valor('dni'))) error('dni', 'DNI no válido: 8 números y su letra.');
  if (!PATRONES.cp.test(valor('cp'))) error('cp', 'El código postal tiene 5 dígitos.');
  if (valor('direccion') === '') error('direccion', 'Escribe tu dirección.');
  if (valor('provincia') === '') error('provincia', 'Elige una provincia.');
  if (!form.querySelector('[name=envio]:checked')) error('envio', 'Elige un tipo de envío.');

  const tarjeta = valor('tarjeta').replace(/\s/g, '');
  if (!PATRONES.tarjeta.test(tarjeta)) error('tarjeta', 'La tarjeta tiene 16 dígitos.');

  const caducidad = valor('caducidad');
  if (!PATRONES.caducidad.test(caducidad)) {
    error('caducidad', 'Fecha no válida (MM/AA).');
  } else if (caducidadVencida(caducidad)) {
    error('caducidad', 'La tarjeta está caducada.');
  }

  if (!PATRONES.cvv.test(valor('cvv'))) error('cvv', 'El CVV tiene 3 dígitos.');
  if (!form.condiciones.checked) error('condiciones', 'Debes aceptar las condiciones.');
  if (carrito.length === 0) error('carrito', 'El carrito está vacío: añade algún producto.');

  return errores;
}

// Control (o grupo de radios) y caja donde va el mensaje
function zonaDe(campo) {
  if (campo === 'carrito') return { control: null, caja: btnPagar };
  if (campo === 'envio') {
    const grupo = form.querySelector('[name=envio]').closest('fieldset');
    return { control: grupo, caja: grupo };
  }
  const control = form.elements[campo];
  return { control, caja: control.parentElement };
}

function mostrarError({ campo, mensaje }) {
  const { control, caja } = zonaDe(campo);
  const p = crear('p', mensaje, 'mensaje-error ancho');
  p.id = 'error-' + campo;

  if (campo === 'carrito') {
    p.setAttribute('role', 'alert');
    caja.before(p);
    return;
  }
  caja.append(p);
  control.classList.add('invalido');
  control.setAttribute('aria-invalid', 'true');
  control.setAttribute('aria-describedby', p.id);
}

function borrarError(campo) {
  const p = document.querySelector('#error-' + campo);
  if (!p) return;
  p.remove();
  const { control } = zonaDe(campo);
  if (control) {
    control.classList.remove('invalido');
    control.removeAttribute('aria-invalid');
    control.removeAttribute('aria-describedby');
  }
}

// Al corregir un campo, su mensaje desaparece
function revisarCampo(e) {
  const campo = e.target.name;
  if (!document.querySelector('#error-' + campo)) return;
  const error = validar().find((x) => x.campo === campo);
  if (error) {
    document.querySelector('#error-' + campo).textContent = error.mensaje;
  } else {
    borrarError(campo);
  }
}
form.addEventListener('input', revisarCampo);
form.addEventListener('change', revisarCampo);

// ===== Pasos 4 y 8: procesar el pedido =====
form.addEventListener('submit', (e) => {
  e.preventDefault(); // la página no se recarga

  document.querySelectorAll('.mensaje-error').forEach((p) => borrarError(p.id.replace('error-', '')));
  const errores = validar();

  if (errores.length > 0) {
    errores.forEach(mostrarError);
    const primero = errores[0].campo;
    if (primero === 'carrito') {
      catalogo.querySelector('.btn-anadir').focus();
    } else if (primero === 'envio') {
      form.querySelector('[name=envio]').focus();
    } else {
      form.elements[primero].focus();
    }
    return;
  }

  mostrarConfirmacion();
});

function mostrarConfirmacion() {
  const datos = Object.fromEntries(new FormData(form));
  const provincia = form.provincia.options[form.provincia.selectedIndex].text;
  const numero = 'BR-' + String(Date.now()).slice(-8);

  const lineas = document.createElement('ul');
  carrito.forEach((l) => {
    lineas.append(crear('li', `${l.cantidad} × ${l.nombre}: ${euros(l.precio * l.cantidad)}`));
  });

  const titulo = crear('h3', '¡Pedido confirmado!');
  titulo.tabIndex = -1;

  const otro = crear('button', 'Hacer otro pedido');
  otro.type = 'button';
  otro.addEventListener('click', () => {
    resumen.hidden = true;
    form.hidden = false;
    form.nombre.focus();
  });

  resumen.textContent = '';
  resumen.append(
    titulo,
    crear('p', 'Número de pedido: ' + numero),
    lineas,
    crear('p', 'Envío: ' + euros(calcularEnvio())),
    crear('p', 'Total pagado: ' + euros(calcularSubtotal() + calcularEnvio())),
    crear('p', `Enviar a: ${datos.nombre.trim()}, ${datos.direccion.trim()}, ${datos.cp} (${provincia})`),
    crear('p', `Contacto: ${datos.email.trim()} · ${datos.movil}`)
  );
  if (datos.notas.trim()) resumen.append(crear('p', 'Notas: ' + datos.notas.trim()));
  resumen.append(otro);

  // Vaciar carrito y formulario (los datos de la tarjeta no se guardan)
  carrito = [];
  form.reset();
  btnPagar.disabled = true;
  pintarContadorNotas();
  actualizar();

  form.hidden = true;
  resumen.hidden = false;
  titulo.focus();
}

// ===== Al abrir la página =====
recuperarCarrito();
pintarCarrito();
pintarContadorNotas();
btnPagar.disabled = !form.condiciones.checked;
