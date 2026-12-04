import { Entidad } from './Entidad.js';
import { Consulta } from './Consulta.js';
import { RegistroVacuna } from './RegistroVacuna.js';
import { textoNoVacio } from './validar.js';

// Historial clínico de una mascota: consultas y vacunas.
export class Expediente extends Entidad {
  #mascotaId;
  #alergias;
  #consultas;
  #vacunas;

  constructor(datos) {
    super(datos);
    this.#mascotaId = textoNoVacio(datos.mascotaId, 'mascotaId');
    this.#alergias = [...(datos.alergias ?? [])];
    this.#consultas = (datos.consultas ?? []).map((c) => Consulta.desdeJSON(c));
    this.#vacunas = (datos.vacunas ?? []).map((v) => RegistroVacuna.desdeJSON(v));
  }

  static desdeJSON(obj) {
    return new Expediente(obj);
  }

  get mascotaId() {
    return this.#mascotaId;
  }

  get alergias() {
    return [...this.#alergias];
  }

  get consultas() {
    return [...this.#consultas];
  }

  get vacunas() {
    return [...this.#vacunas];
  }

  agregarConsulta(consulta) {
    this.#consultas.push(consulta);
  }

  aplicarVacuna(registro) {
    this.#vacunas.push(registro);
  }

  toJSON() {
    return {
      ...super.toJSON(),
      mascotaId: this.#mascotaId,
      alergias: this.alergias,
      consultas: this.#consultas.map((c) => c.toJSON()),
      vacunas: this.#vacunas.map((v) => v.toJSON()),
    };
  }
}
