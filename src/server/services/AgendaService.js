import path from 'node:path';
import { Repositorio } from '../repositories/Repositorio.js';
import { Cita } from '../models/Cita.js';
import { ConflictoError } from '../errors/ConflictoError.js';
import { ValidacionError } from '../errors/ValidacionError.js';
import { mezclar } from '../models/mezclar.js';

// Campos de una cita que se pueden editar (el estado cambia con las acciones).
const EDITABLES = ['fechaHora', 'duracionMin', 'veterinarioId', 'servicio', 'motivo'];

// Acción del cliente -> método de Cita que hace la transición.
const ACCIONES = { confirmar: 'confirmar', cancelar: 'cancelar', completar: 'completar' };

// Casos de uso de la agenda: listar citas y agendar nuevas.
export class AgendaService {
  #citas;
  #mascotas;
  #veterinarios;

  constructor(carpetaDatos) {
    this.#citas = new Repositorio(path.join(carpetaDatos, 'citas.json'));
    this.#mascotas = new Repositorio(path.join(carpetaDatos, 'mascotas.json'));
    this.#veterinarios = new Repositorio(path.join(carpetaDatos, 'veterinarios.json'));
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
    this.#verificarReferencias(nueva);
    this.#verificarEmpalme(nueva, existentes);
    this.#citas.agregar(nueva.toJSON());
    return nueva.toJSON();
  }

  // Edita fecha/hora, duración, veterinario, servicio y motivo. Valida con Cita
  // y revisa empalmes sin contar la propia cita. Solo citas Pendiente o Confirmada.
  actualizarCita(id, cambios) {
    const actual = Cita.desdeJSON(this.#citas.buscarPorId(id));
    if (actual.estado === 'Completada' || actual.estado === 'Cancelada') {
      throw new ValidacionError(`No se puede editar una cita ${actual.estado}`);
    }
    const editada = Cita.desdeJSON(mezclar(actual.toJSON(), cambios, EDITABLES));
    this.#verificarReferencias(editada);
    const otras = this.#citas.listar().filter((c) => c.id !== id).map((c) => Cita.desdeJSON(c));
    this.#verificarEmpalme(editada, otras);
    this.#citas.guardar(editada.toJSON());
    return editada.toJSON();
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

  // La mascota y el veterinario de la cita deben existir (si no, 404).
  #verificarReferencias(cita) {
    this.#mascotas.buscarPorId(cita.mascotaId);
    this.#veterinarios.buscarPorId(cita.veterinarioId);
  }

  #verificarEmpalme(cita, otras) {
    if (otras.some((c) => cita.seEmpalmaCon(c))) {
      throw new ConflictoError('El veterinario ya tiene una cita en ese horario');
    }
  }

  // cit-<número más alto + 1>
  #generarId(citas) {
    const numeros = citas.map((c) => Number(c.id.replace('cit-', '')) || 0);
    return `cit-${Math.max(0, ...numeros) + 1}`;
  }
}
