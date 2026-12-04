import { ValidacionError } from '../errors/ValidacionError.js';

// Funciones pequeñas que usan todos los modelos para validar datos.
export function textoNoVacio(valor, campo) {
  if (typeof valor !== 'string' || valor.trim() === '') {
    throw new ValidacionError(`${campo} es obligatorio`);
  }
  return valor.trim();
}

export function numeroPositivo(valor, campo) {
  if (typeof valor !== 'number' || !Number.isFinite(valor) || valor <= 0) {
    throw new ValidacionError(`${campo} debe ser un número mayor a 0`);
  }
  return valor;
}

export function opcionDeLista(valor, opciones, campo) {
  if (!opciones.includes(valor)) {
    throw new ValidacionError(`${campo} debe ser uno de: ${opciones.join(', ')}`);
  }
  return valor;
}

export function fechaValida(valor, campo) {
  if (typeof valor !== 'string' || Number.isNaN(new Date(valor).getTime())) {
    throw new ValidacionError(`${campo} no es una fecha válida`);
  }
  return valor;
}
