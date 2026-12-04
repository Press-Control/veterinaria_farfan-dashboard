import { ValidacionError } from './errors/ValidacionError.js';

// Lee el cuerpo de la petición como JSON; si no lo es, ValidacionError (400).
export async function leerJSON(request) {
  return request.json().catch(() => {
    throw new ValidacionError('El cuerpo debe ser JSON válido');
  });
}
