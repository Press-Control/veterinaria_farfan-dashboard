import path from 'node:path';
import { Repositorio } from '../repositories/Repositorio.js';
import { Cliente } from '../models/Cliente.js';
import { crearMascota } from '../models/crearMascota.js';
import { Veterinario } from '../models/Veterinario.js';
import { Expediente } from '../models/Expediente.js';
import { Consulta } from '../models/Consulta.js';
import { RegistroVacuna } from '../models/RegistroVacuna.js';
import { Cita } from '../models/Cita.js';
import { ValidacionError } from '../errors/ValidacionError.js';
import { ConflictoError } from '../errors/ConflictoError.js';
import { mezclar } from '../models/mezclar.js';

// Campos que se pueden editar de cada recurso (el resto no cambia).
const EDITABLES = {
  cliente: ['nombre', 'apellidos', 'telefono', 'email', 'direccion'],
  mascota: ['nombre', 'raza', 'peso', 'fechaNacimiento', 'sexo'],
  veterinario: ['especialidad', 'horario', 'disponible'],
};

// Casos de uso de consulta: clientes, mascotas, veterinarios y expedientes.
export class ClinicaService {
  #clientes;
  #mascotas;
  #veterinarios;
  #expedientes;
  #citas;

  constructor(carpetaDatos) {
    const repo = (archivo) => new Repositorio(path.join(carpetaDatos, archivo));
    this.#clientes = repo('clientes.json');
    this.#mascotas = repo('mascotas.json');
    this.#veterinarios = repo('veterinarios.json');
    this.#expedientes = repo('consultas.json');
    this.#citas = repo('citas.json');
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

  // Edita un cliente: mezcla los cambios, valida con Cliente y guarda.
  actualizarCliente(id, cambios) {
    const actual = Cliente.desdeJSON(this.#clientes.buscarPorId(id));
    const editado = Cliente.desdeJSON(mezclar(actual.toJSON(), cambios, EDITABLES.cliente));
    this.#clientes.guardar(editado.toJSON());
    return editado.toJSON();
  }

  // Edita una mascota; especie y dueño no cambian en esta fase.
  actualizarMascota(id, cambios) {
    const actual = crearMascota(this.#mascotas.buscarPorId(id));
    const editada = crearMascota(mezclar(actual.toJSON(), cambios, EDITABLES.mascota));
    this.#mascotas.guardar(editada.toJSON());
    return editada.toJSON();
  }

  // Edita especialidad, horario y disponibilidad de un veterinario.
  actualizarVeterinario(id, cambios) {
    const actual = Veterinario.desdeJSON(this.#veterinarios.buscarPorId(id));
    const editado = Veterinario.desdeJSON(mezclar(actual.toJSON(), cambios, EDITABLES.veterinario));
    this.#veterinarios.guardar(editado.toJSON());
    return editado.toJSON();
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

  // Agrega una consulta al expediente (se crea al primer registro). La consulta
  // va ligada a una cita de esa mascota que no esté cancelada ni ya registrada;
  // el veterinario es el de la cita. "receta" es una lista de indicaciones.
  registrarConsulta(mascotaId, datos) {
    const expediente = this.#expedienteParaEscribir(mascotaId);
    const cuerpo = this.#objeto(datos);
    if (cuerpo.receta !== undefined && !Array.isArray(cuerpo.receta)) {
      throw new ValidacionError('receta debe ser una lista de indicaciones');
    }
    const registradas = this.#expedientes.listar().flatMap((e) => e.consultas ?? []);
    const consulta = new Consulta({
      ...cuerpo,
      id: this.#generarId('con', registradas),
      fechaCreacion: new Date().toISOString(),
      receta: [],
    });
    (cuerpo.receta ?? []).forEach((indicacion) => consulta.recetar(indicacion));
    const cita = Cita.desdeJSON(this.#citas.buscarPorId(consulta.citaId));
    if (cita.mascotaId !== mascotaId) {
      throw new ValidacionError('La cita no pertenece a esta mascota');
    }
    if (cita.estado === 'Cancelada') {
      throw new ValidacionError('No se puede registrar una consulta de una cita Cancelada');
    }
    if (registradas.some((c) => c.citaId === cita.id)) {
      throw new ConflictoError('La cita ya tiene una consulta registrada');
    }
    expediente.agregarConsulta(consulta);
    this.#guardarExpediente(expediente);
    return consulta.toJSON();
  }

  // Agrega una vacuna aplicada al expediente (se crea al primer registro).
  registrarVacuna(mascotaId, datos) {
    const expediente = this.#expedienteParaEscribir(mascotaId);
    const cuerpo = this.#objeto(datos);
    const registradas = this.#expedientes.listar().flatMap((e) => e.vacunas ?? []);
    const vacuna = new RegistroVacuna({
      ...cuerpo,
      id: this.#generarId('vac', registradas),
      fechaCreacion: new Date().toISOString(),
    });
    this.#veterinarios.buscarPorId(vacuna.veterinarioId);
    expediente.aplicarVacuna(vacuna);
    this.#guardarExpediente(expediente);
    return vacuna.toJSON();
  }

  #objeto(datos) {
    if (datos === null || typeof datos !== 'object' || Array.isArray(datos)) {
      throw new ValidacionError('El cuerpo debe ser un objeto JSON');
    }
    return datos;
  }

  // El expediente guardado de la mascota, o uno nuevo (con id exp-<n>) si aún no tiene.
  #expedienteParaEscribir(mascotaId) {
    this.#mascotas.buscarPorId(mascotaId);
    const lista = this.#expedientes.listar();
    const guardado = lista.find((e) => e.mascotaId === mascotaId);
    return guardado
      ? Expediente.desdeJSON(guardado)
      : new Expediente({ id: this.#generarId('exp', lista), mascotaId });
  }

  // Si el expediente ya estaba en el archivo lo reemplaza; si no, lo agrega.
  #guardarExpediente(expediente) {
    const datos = expediente.toJSON();
    const existe = this.#expedientes.listar().some((e) => e.id === datos.id);
    if (existe) this.#expedientes.guardar(datos);
    else this.#expedientes.agregar(datos);
  }

  // <prefijo>-<número más alto + 1>
  #generarId(prefijo, registros) {
    const numeros = registros.map((r) => Number(r.id.replace(`${prefijo}-`, '')) || 0);
    return `${prefijo}-${Math.max(0, ...numeros) + 1}`;
  }
}
