import { connection } from 'next/server';
import { crearAgenda, crearClinica } from '@/server/servicios.js';
import type { Cita, Cliente, Expediente, Mascota, Veterinario } from '@/types/domain';

// Lectura de datos para las páginas: llama a los mismos servicios que la API.
// connection() hace que los JSON se lean en cada petición y no en el build.

export async function obtenerClientes(): Promise<Cliente[]> {
  await connection();
  return crearClinica().listarClientes();
}

export async function obtenerMascotas(): Promise<Mascota[]> {
  await connection();
  return crearClinica().listarMascotas();
}

export async function obtenerVeterinarios(): Promise<Veterinario[]> {
  await connection();
  return crearClinica().listarVeterinarios();
}

export async function obtenerCitas(): Promise<Cita[]> {
  await connection();
  return crearAgenda().listarCitas();
}

/** Un expediente por cada mascota (vacío si aún no tiene registros). */
export async function obtenerExpedientes(): Promise<Expediente[]> {
  await connection();
  const clinica = crearClinica();
  return clinica.listarMascotas().map((m: Mascota) => clinica.expedienteDe(m.id));
}

/** Cuenta las citas por día de la semana (Lun a Sáb) para la gráfica. */
export function citasPorDia(citas: Cita[]) {
  const dias = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
  return dias.slice(1).map((dia) => ({
    dia,
    citas: citas.filter((c) => dias[new Date(c.fechaHora).getDay()] === dia).length,
  }));
}

/** Busca un elemento por id en una lista ya cargada. */
export function buscarPorId<T extends { id: string }>(lista: T[], id: string) {
  return lista.find((x) => x.id === id);
}
