import path from 'node:path';
import { Repositorio } from '../repositories/Repositorio.js';
import { Cliente } from '../models/Cliente.js';
import { crearMascota } from '../models/crearMascota.js';
import { Veterinario } from '../models/Veterinario.js';
import { Expediente } from '../models/Expediente.js';

// Casos de uso de consulta: clientes, mascotas, veterinarios y expedientes.
export class ClinicaService {
  #clientes;
  #mascotas;
  #veterinarios;
  #expedientes;

  constructor(carpetaDatos) {
    const repo = (archivo) => new Repositorio(path.join(carpetaDatos, archivo));
    this.#clientes = repo('clientes.json');
    this.#mascotas = repo('mascotas.json');
    this.#veterinarios = repo('veterinarios.json');
    this.#expedientes = repo('consultas.json');
  }

  // Cada cliente incluye además el arreglo "mascotas" con los objetos.
  listarClientes() {
    const mascotas = this.listarMascotas();
    return this.#clientes.listar().map((datos) => {
      const cliente = Cliente.desdeJSON(datos);
      return {
        ...cliente.toJSON(),
        mascotas: mascotas.filter((m) => cliente.mascotaIds.includes(m.id)),
      };
    });
  }

  listarMascotas() {
    return this.#mascotas.listar().map((m) => crearMascota(m).toJSON());
  }

  listarVeterinarios() {
    return this.#veterinarios.listar().map((v) => Veterinario.desdeJSON(v).toJSON());
  }

  // Expediente de una mascota; si aún no tiene registros, se devuelve vacío.
  expedienteDe(mascotaId) {
    const mascota = crearMascota(this.#mascotas.buscarPorId(mascotaId));
    const guardado = this.#expedientes.listar().find((e) => e.mascotaId === mascotaId);
    const expediente = guardado
      ? Expediente.desdeJSON(guardado)
      : new Expediente({
          id: `exp-${mascota.id}`,
          fechaCreacion: mascota.fechaCreacion,
          mascotaId,
        });
    return expediente.toJSON();
  }
}
