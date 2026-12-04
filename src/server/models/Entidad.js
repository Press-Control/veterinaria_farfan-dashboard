import { textoNoVacio, fechaValida } from './validar.js';

// Clase base: todo lo que se guarda tiene id y fecha de creación.
export class Entidad {
  #id;
  #fechaCreacion;

  constructor({ id, fechaCreacion = new Date().toISOString() }) {
    this.#id = textoNoVacio(id, 'id');
    this.#fechaCreacion = fechaValida(fechaCreacion, 'fechaCreacion');
  }

  get id() {
    return this.#id;
  }

  get fechaCreacion() {
    return this.#fechaCreacion;
  }

  toJSON() {
    return { id: this.#id, fechaCreacion: this.#fechaCreacion };
  }
}
