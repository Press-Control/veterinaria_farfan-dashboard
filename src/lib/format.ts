/** Fecha de referencia de la demo: "hoy" para los datos de ejemplo de data/. */
export const HOY = '2026-12-01';

const fecha = new Intl.DateTimeFormat('es-MX', { dateStyle: 'medium' });
const fechaHora = new Intl.DateTimeFormat('es-MX', { dateStyle: 'medium', timeStyle: 'short' });
const hora = new Intl.DateTimeFormat('es-MX', { timeStyle: 'short' });

/** 'AAAA-MM-DD' se interpreta como hora local (no UTC) para no correr el día. */
const aFecha = (iso: string) => new Date(iso.length === 10 ? `${iso}T00:00:00` : iso);

export const formatoFecha = (iso: string) => fecha.format(aFecha(iso));
export const formatoFechaHora = (iso: string) => fechaHora.format(aFecha(iso));
export const formatoHora = (iso: string) => hora.format(aFecha(iso));

/** Edad en años cumplidos (en el backend es el getter Mascota.edad). */
export const edadEnAnios = (iso: string, hoy: Date = aFecha(HOY)) => {
  const unAnio = 365.25 * 24 * 60 * 60 * 1000;
  return Math.floor((hoy.getTime() - aFecha(iso).getTime()) / unAnio);
};

export const nombreServicio: Record<string, string> = {
  ConsultaGeneral: 'Consulta general',
  Cirugia: 'Cirugía',
  Estetica: 'Estética',
  Vacunacion: 'Vacunación',
};
