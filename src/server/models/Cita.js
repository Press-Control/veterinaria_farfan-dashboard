import { Entidad } from './Entidad.js';
import { ValidacionError } from '../errors/ValidacionError.js';
import { textoNoVacio, numeroPositivo, opcionDeLista, fechaValida } from './validar.js';

const SERVICIOS = ['ConsultaGeneral', 'Cirugia', 'Estetica', 'Vacunacion'];
const ESTADOS = ['Pendiente', 'Confirmada', 'Completada', 'Cancelada'];

// Estados a los que se puede pasar desde cada estado.
const TRANSICIONES = {
  Pendiente: ['Confirmada', 'Cancelada'],
  Confirmada: ['Completada', 'Cancelada'],
  Completada: [],
  Cancelada: [],
};

export class Cita extends Entidad {
  #fechaHora;
  #duracionMin;
  #mascotaId;
  #veterinarioId;
  #servicio;
  #motivo;
  #estado;

  constructor(datos) {
    super(datos);
    this.#fechaHora = fechaValida(datos.fechaHora, 'fechaHora');
    this.#duracionMin = numeroPositivo(datos.duracionMin, 'duracionMin');
    this.#mascotaId = textoNoVacio(datos.mascotaId, 'mascotaId');
    this.#veterinarioId = textoNoVacio(datos.veterinarioId, 'veterinarioId');
    this.#servicio = opcionDeLista(datos.servicio, SERVICIOS, 'servicio');
    this.#motivo = textoNoVacio(datos.motivo, 'motivo');
    this.#estado = opcionDeLista(datos.estado ?? 'Pendiente', ESTADOS, 'estado');
  }

  static desdeJSON(obj) {
    return new Cita(obj);
  }

  get fechaHora() {
    return this.#fechaHora;
  }

  get duracionMin() {
    return this.#duracionMin;
  }

  get mascotaId() {
    return this.#mascotaId;
  }

  get veterinarioId() {
    return this.#veterinarioId;
  }

  get servicio() {
    return this.#servicio;
  }

  get motivo() {
    return this.#motivo;
  }

  get estado() {
    return this.#estado;
  }

  confirmar() {
    this.#cambiarEstado('Confirmada');
  }

  cancelar() {
    this.#cambiarEstado('Cancelada');
  }

  completar() {
    this.#cambiarEstado('Completada');
  }

  // Mismo veterinario y horarios que se traslapan; las canceladas no cuentan.
  seEmpalmaCon(otra) {
    if (this.#estado === 'Cancelada' || otra.estado === 'Cancelada') return false;
    if (this.#veterinarioId !== otra.veterinarioId) return false;
    const inicio = new Date(this.#fechaHora).getTime();
    const fin = inicio + this.#duracionMin * 60000;
    const inicioOtra = new Date(otra.fechaHora).getTime();
    const finOtra = inicioOtra + otra.duracionMin * 60000;
    return inicio < finOtra && inicioOtra < fin;
  }

  #cambiarEstado(nuevo) {
    if (!TRANSICIONES[this.#estado].includes(nuevo)) {
      throw new ValidacionError(`No se puede pasar de ${this.#estado} a ${nuevo}`);
    }
    this.#estado = nuevo;
  }

  toJSON() {
    return {
      ...super.toJSON(),
      fechaHora: this.#fechaHora,
      duracionMin: this.#duracionMin,
      mascotaId: this.#mascotaId,
      veterinarioId: this.#veterinarioId,
      servicio: this.#servicio,
      motivo: this.#motivo,
      estado: this.#estado,
    };
  }
}
