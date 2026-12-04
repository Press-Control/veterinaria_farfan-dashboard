import path from 'node:path';
import { Repositorio } from '../repositories/Repositorio.js';
import { Cita } from '../models/Cita.js';
import { ConflictoError } from '../errors/ConflictoError.js';
import { ValidacionError } from '../errors/ValidacionError.js';

// Acción del cliente -> método de Cita que hace la transición.
const ACCIONES = { confirmar: 'confirmar', cancelar: 'cancelar', completar: 'completar' };

// Casos de uso de la agenda: listar citas y agendar nuevas.
export class AgendaService {
  #citas;

  constructor(carpetaDatos) {
    this.#citas = new Repositorio(path.join(carpetaDatos, 'citas.json'));
  }

  listarCitas() {
    return this.#citas.listar().map((c) => Cita.desdeJSON(c).toJSON());
  }

  // Valida con Cita, rechaza empalmes y guarda con un id nuevo.
  crearCita(datos) {
    const existentes = this.#citas.listar().map((c) => Cita.desdeJSON(c));
    const nueva = new Cita({
      ...datos,
      id: this.#generarId(existentes),
      fechaCreacion: new Date().toISOString(),
    });
    if (existentes.some((c) => nueva.seEmpalmaCon(c))) {
      throw new ConflictoError('El veterinario ya tiene una cita en ese horario');
    }
    this.#citas.agregar(nueva.toJSON());
    return nueva.toJSON();
  }

  // Aplica confirmar, cancelar o completar; Cita valida la transición.
  cambiarEstado(id, accion) {
    if (typeof accion !== 'string' || !Object.hasOwn(ACCIONES, accion)) {
      throw new ValidacionError(`accion debe ser una de: ${Object.keys(ACCIONES).join(', ')}`);
    }
    const cita = Cita.desdeJSON(this.#citas.buscarPorId(id));
    cita[ACCIONES[accion]]();
    this.#citas.guardar(cita.toJSON());
    return cita.toJSON();
  }

  // cit-<número más alto + 1>
  #generarId(citas) {
    const numeros = citas.map((c) => Number(c.id.replace('cit-', '')) || 0);
    return `cit-${Math.max(0, ...numeros) + 1}`;
  }
}
