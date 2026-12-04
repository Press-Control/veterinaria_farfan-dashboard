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

  // Valida con Cliente y guarda con un id nuevo; un cliente nuevo no tiene mascotas.
  crearCliente(datos) {
    const nuevo = new Cliente({
      ...datos,
      id: this.#generarId('cli', this.#clientes.listar()),
      fechaCreacion: new Date().toISOString(),
      mascotaIds: [],
    });
    this.#clientes.agregar(nuevo.toJSON());
    return nuevo.toJSON();
  }

  // Valida con crearMascota, exige que el dueño exista y lo enlaza en mascotaIds.
  crearMascota(datos) {
    const nueva = crearMascota({
      ...datos,
      id: this.#generarId('mas', this.#mascotas.listar()),
      fechaCreacion: new Date().toISOString(),
    });
    const dueno = Cliente.desdeJSON(this.#clientes.buscarPorId(nueva.duenoId));
    dueno.agregarMascota(nueva.id);
    this.#mascotas.agregar(nueva.toJSON());
    this.#clientes.guardar(dueno.toJSON());
    return nueva.toJSON();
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

  // <prefijo>-<número más alto + 1>
  #generarId(prefijo, registros) {
    const numeros = registros.map((r) => Number(r.id.replace(`${prefijo}-`, '')) || 0);
    return `${prefijo}-${Math.max(0, ...numeros) + 1}`;
  }
}
