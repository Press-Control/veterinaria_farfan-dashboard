import { Entidad } from './Entidad.js';
import { ValidacionError } from '../errors/ValidacionError.js';
import { textoNoVacio } from './validar.js';

// Clase abstracta: datos comunes de una persona.
export class Persona extends Entidad {
  #nombre;
  #apellidos;

  constructor(datos) {
    super(datos);
    if (new.target === Persona) throw new Error('Persona es abstracta');
    this.#nombre = textoNoVacio(datos.nombre, 'nombre');
    this.#apellidos = textoNoVacio(datos.apellidos, 'apellidos');
  }

  get nombre() {
    return this.#nombre;
  }

  get apellidos() {
    return this.#apellidos;
  }

  get nombreCompleto() {
    return `${this.#nombre} ${this.#apellidos}`;
  }

  // Los correos se validan en las subclases que lo guardan.
  static validarEmail(email) {
    if (typeof email !== 'string' || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
      throw new ValidacionError('email no es válido');
    }
    return email;
  }

  toJSON() {
    return { ...super.toJSON(), nombre: this.#nombre, apellidos: this.#apellidos };
  }
}
