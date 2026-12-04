import type { Cita, Cliente, Especie, Mascota, Sexo, TipoServicio } from '@/types/domain';

// Escritura desde el navegador: llama a la API con fetch.
// Va aparte de api.ts porque ese archivo usa los servicios del servidor (fs).

export type AccionCita = 'confirmar' | 'cancelar' | 'completar';

export interface DatosCliente {
  nombre: string;
  apellidos: string;
  telefono: string;
  email: string;
  direccion: string;
}

export interface DatosMascota {
  nombre: string;
  especie: Especie;
  raza: string;
  sexo: Sexo;
  fechaNacimiento: string;
  peso: number;
  duenoId: string;
}

export interface DatosCita {
  mascotaId: string;
  veterinarioId: string;
  servicio: TipoServicio;
  fechaHora: string;
  duracionMin: number;
  motivo: string;
}

/** Lo que se puede cambiar de una cita (el estado va por cambiarEstadoCita). */
export type CambiosCita = Omit<DatosCita, 'mascotaId'>;

/** Envía JSON; si la API responde con error lanza Error con el mensaje de `{ error }`. */
async function enviar<T>(metodo: 'POST' | 'PUT' | 'PATCH', ruta: string, cuerpo: unknown): Promise<T> {
  let res: Response;
  try {
    res = await fetch(ruta, {
      method: metodo,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(cuerpo),
    });
  } catch {
    throw new Error('No se pudo conectar con el servidor');
  }
  const json = await res.json().catch(() => null);
  if (!res.ok) throw new Error(json?.error ?? `Error ${res.status}`);
  return json as T;
}

export const crearCliente = (datos: DatosCliente) => enviar<Cliente>('POST', '/api/clientes', datos);

export const crearMascota = (datos: DatosMascota) => enviar<Mascota>('POST', '/api/mascotas', datos);

export const crearCita = (datos: DatosCita) => enviar<Cita>('POST', '/api/citas', datos);

export const editarCita = (id: string, cambios: CambiosCita) =>
  enviar<Cita>('PUT', `/api/citas/${encodeURIComponent(id)}`, cambios);

export const cambiarEstadoCita = (id: string, accion: AccionCita) =>
  enviar<Cita>('PATCH', `/api/citas/${encodeURIComponent(id)}`, { accion });

/** Mensaje legible de cualquier error capturado. */
export const mensajeDeError = (e: unknown) => (e instanceof Error ? e.message : 'Error desconocido');
