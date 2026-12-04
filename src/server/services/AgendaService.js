import path from 'node:path';
import { Repositorio } from '../repositories/Repositorio.js';
import { Cita } from '../models/Cita.js';
import { ConflictoError } from '../errors/ConflictoError.js';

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

  // cit-<número más alto + 1>
  #generarId(citas) {
    const numeros = citas.map((c) => Number(c.id.replace('cit-', '')) || 0);
    return `cit-${Math.max(0, ...numeros) + 1}`;
  }
}
