/**
 * Tipos del front que reflejan las clases del dominio (ver docs/02-diagrama-clases.md).
 * Son solo la forma de los datos que devolverá la API; la lógica vive en el backend POO.
 */

export type Especie = 'Perro' | 'Gato' | 'Exotico';
export type Sexo = 'Macho' | 'Hembra';
export type EstadoCita = 'Pendiente' | 'Confirmada' | 'Completada' | 'Cancelada';
export type TipoServicio = 'ConsultaGeneral' | 'Cirugia' | 'Estetica' | 'Vacunacion';

/** Entidad: id común de todo lo que se guarda. */
export interface Entidad {
  id: string;
  fechaCreacion: string;
}

/** Cliente (dueño), hereda de Persona. */
export interface Cliente extends Entidad {
  nombre: string;
  apellidos: string;
  telefono: string;
  email: string;
  direccion: string;
  mascotaIds: string[];
}

/** Mascota (abstracta en el backend): Perro, Gato o Exotico. */
export interface Mascota extends Entidad {
  nombre: string;
  especie: Especie;
  raza: string;
  sexo: Sexo;
  fechaNacimiento: string;
  peso: number;
  duenoId: string;
}

/** Veterinario, hereda de Empleado → Persona. */
export interface Veterinario extends Entidad {
  nombre: string;
  apellidos: string;
  cedula: string;
  especialidad: string;
  horario: string;
  disponible: boolean;
}

/** Cita: une mascota, veterinario y servicio. */
export interface Cita extends Entidad {
  fechaHora: string;
  duracionMin: number;
  mascotaId: string;
  veterinarioId: string;
  servicio: TipoServicio;
  motivo: string;
  estado: EstadoCita;
}

/** Consulta: lo que pasó en la atención; vive dentro del Expediente. */
export interface Consulta extends Entidad {
  citaId: string;
  fecha: string;
  diagnostico: string;
  peso: number;
  temperatura: number;
  receta: string[];
}

/** RegistroVacuna: una vacuna aplicada. */
export interface RegistroVacuna extends Entidad {
  vacuna: string;
  fechaAplicacion: string;
  proximaDosis: string;
  veterinarioId: string;
}

/** Expediente: composición con Mascota (nace y muere con ella). */
export interface Expediente extends Entidad {
  mascotaId: string;
  alergias: string[];
  consultas: Consulta[];
  vacunas: RegistroVacuna[];
}
