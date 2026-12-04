import { VetError } from './errors/VetError.js';

// Convierte un error en Response: VetError usa su código; lo demás es 500.
export function responderError(error) {
  if (error instanceof VetError) {
    return Response.json({ error: error.message }, { status: error.statusCode });
  }
  console.error(error);
  return Response.json({ error: 'Error interno del servidor' }, { status: 500 });
}
