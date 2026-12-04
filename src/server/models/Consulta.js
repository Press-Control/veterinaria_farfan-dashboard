import { Entidad } from './Entidad.js';
import { ValidacionError } from '../errors/ValidacionError.js';
import { textoNoVacio, numeroPositivo, fechaValida } from './validar.js';

// Lo que pasó en una atención; vive dentro del Expediente.
export class Consulta extends Entidad {
  #citaId;
  #fecha;
  #diagnostico;
  #peso;
  #temperatura;
  #receta;

  constructor(datos) {
    super(datos);
    this.#citaId = textoNoVacio(datos.citaId, 'citaId');
    this.#fecha = fechaValida(datos.fecha, 'fecha');
    this.#diagnostico = textoNoVacio(datos.diagnostico, 'diagnostico');
    this.#peso = numeroPositivo(datos.peso, 'peso');
    this.#temperatura = numeroPositivo(datos.temperatura, 'temperatura');
    this.#receta = [...(datos.receta ?? [])];
  }

  static desdeJSON(obj) {
    return new Consulta(obj);
  }

  get citaId() {
    return this.#citaId;
  }

  get fecha() {
    return this.#fecha;
  }

  get diagnostico() {
    return this.#diagnostico;
  }

  get peso() {
    return this.#peso;
  }

  get temperatura() {
    return this.#temperatura;
  }

  get receta() {
    return [...this.#receta];
  }

  recetar(indicacion) {
    if (typeof indicacion !== 'string' || indicacion.trim() === '') {
      throw new ValidacionError('La indicación no puede estar vacía');
    }
    this.#receta.push(indicacion.trim());
  }

  toJSON() {
    return {
      ...super.toJSON(),
      citaId: this.#citaId,
      fecha: this.#fecha,
      diagnostico: this.#diagnostico,
      peso: this.#peso,
      temperatura: this.#temperatura,
      receta: this.receta,
    };
  }
}
