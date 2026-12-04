import { crearAgenda } from '../../../server/servicios.js';
import { responderError } from '../../../server/responderError.js';
import { ValidacionError } from '../../../server/errors/ValidacionError.js';

export async function GET(request) {
  request.url; // leer la petición evita que Next prerenderice la respuesta
  try {
    return Response.json(crearAgenda().listarCitas());
  } catch (error) {
    return responderError(error);
  }
}

export async function POST(request) {
  try {
    const datos = await request.json().catch(() => {
      throw new ValidacionError('El cuerpo debe ser JSON válido');
    });
    return Response.json(crearAgenda().crearCita(datos), { status: 201 });
  } catch (error) {
    return responderError(error);
  }
}
