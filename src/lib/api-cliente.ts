import type { Cita, Cliente, Especie, Mascota, Sexo } from '@/types/domain';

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

/** Envía JSON; si la API responde con error lanza Error con el mensaje de `{ error }`. */
async function enviar<T>(metodo: 'POST' | 'PATCH', ruta: string, cuerpo: unknown): Promise<T> {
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

export const cambiarEstadoCita = (id: string, accion: AccionCita) =>
  enviar<Cita>('PATCH', `/api/citas/${encodeURIComponent(id)}`, { accion });

/** Mensaje legible de cualquier error capturado. */
export const mensajeDeError = (e: unknown) => (e instanceof Error ? e.message : 'Error desconocido');
