import { Empleado } from './Empleado.js';
import { ValidacionError } from '../errors/ValidacionError.js';
import { textoNoVacio } from './validar.js';

export class Veterinario extends Empleado {
  #cedula;
  #especialidad;
  #disponible;

  constructor(datos) {
    super(datos);
    this.#cedula = textoNoVacio(datos.cedula, 'cedula');
    this.#especialidad = textoNoVacio(datos.especialidad, 'especialidad');
    this.#disponible = datos.disponible ?? true;
    if (typeof this.#disponible !== 'boolean') {
      throw new ValidacionError('disponible debe ser verdadero o falso');
    }
  }

  static desdeJSON(obj) {
    return new Veterinario(obj);
  }

  get cedula() {
    return this.#cedula;
  }

  get especialidad() {
    return this.#especialidad;
  }

  get disponible() {
    return this.#disponible;
  }

  cambiarDisponibilidad(disponible) {
    if (typeof disponible !== 'boolean') {
      throw new ValidacionError('disponible debe ser verdadero o falso');
    }
    this.#disponible = disponible;
  }

  toJSON() {
    return {
      ...super.toJSON(),
      cedula: this.#cedula,
      especialidad: this.#especialidad,
      disponible: this.#disponible,
    };
  }
}
