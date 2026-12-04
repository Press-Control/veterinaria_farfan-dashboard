import { Persona } from './Persona.js';
import { ValidacionError } from '../errors/ValidacionError.js';
import { textoNoVacio } from './validar.js';

// Dueño de mascotas.
export class Cliente extends Persona {
  #telefono;
  #email;
  #direccion;
  #mascotaIds;

  constructor(datos) {
    super(datos);
    this.#telefono = textoNoVacio(datos.telefono, 'telefono');
    this.#email = Persona.validarEmail(datos.email);
    this.#direccion = textoNoVacio(datos.direccion, 'direccion');
    this.#mascotaIds = [...(datos.mascotaIds ?? [])];
  }

  static desdeJSON(obj) {
    return new Cliente(obj);
  }

  get telefono() {
    return this.#telefono;
  }

  get email() {
    return this.#email;
  }

  get direccion() {
    return this.#direccion;
  }

  get mascotaIds() {
    return [...this.#mascotaIds];
  }

  agregarMascota(mascotaId) {
    textoNoVacio(mascotaId, 'mascotaId');
    if (this.#mascotaIds.includes(mascotaId)) {
      throw new ValidacionError('La mascota ya pertenece a este cliente');
    }
    this.#mascotaIds.push(mascotaId);
  }

  quitarMascota(mascotaId) {
    if (!this.#mascotaIds.includes(mascotaId)) {
      throw new ValidacionError('La mascota no pertenece a este cliente');
    }
    this.#mascotaIds = this.#mascotaIds.filter((id) => id !== mascotaId);
  }

  toJSON() {
    return {
      ...super.toJSON(),
      telefono: this.#telefono,
      email: this.#email,
      direccion: this.#direccion,
      mascotaIds: this.mascotaIds,
    };
  }
}
