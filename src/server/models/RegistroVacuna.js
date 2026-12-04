import { Entidad } from './Entidad.js';
import { ValidacionError } from '../errors/ValidacionError.js';
import { textoNoVacio, fechaValida } from './validar.js';

// Una vacuna aplicada a una mascota.
export class RegistroVacuna extends Entidad {
  #vacuna;
  #fechaAplicacion;
  #proximaDosis;
  #veterinarioId;

  constructor(datos) {
    super(datos);
    this.#vacuna = textoNoVacio(datos.vacuna, 'vacuna');
    this.#fechaAplicacion = fechaValida(datos.fechaAplicacion, 'fechaAplicacion');
    this.#proximaDosis = fechaValida(datos.proximaDosis, 'proximaDosis');
    this.#veterinarioId = textoNoVacio(datos.veterinarioId, 'veterinarioId');
    if (new Date(this.#proximaDosis) < new Date(this.#fechaAplicacion)) {
      throw new ValidacionError('proximaDosis no puede ser anterior a fechaAplicacion');
    }
  }

  static desdeJSON(obj) {
    return new RegistroVacuna(obj);
  }

  get vacuna() {
    return this.#vacuna;
  }

  get fechaAplicacion() {
    return this.#fechaAplicacion;
  }

  get proximaDosis() {
    return this.#proximaDosis;
  }

  get veterinarioId() {
    return this.#veterinarioId;
  }

  // La vacuna está vencida si su próxima dosis ya pasó.
  estaVencida(hoy = new Date()) {
    return new Date(this.#proximaDosis) < hoy;
  }

  toJSON() {
    return {
      ...super.toJSON(),
      vacuna: this.#vacuna,
      fechaAplicacion: this.#fechaAplicacion,
      proximaDosis: this.#proximaDosis,
      veterinarioId: this.#veterinarioId,
    };
  }
}
