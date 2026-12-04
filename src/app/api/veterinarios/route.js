import { crearClinica } from '../../../server/servicios.js';
import { responderError } from '../../../server/responderError.js';

export async function GET(request) {
  request.url; // leer la petición evita que Next prerenderice la respuesta
  try {
    return Response.json(crearClinica().listarVeterinarios());
  } catch (error) {
    return responderError(error);
  }
}
