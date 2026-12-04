import { crearClinica } from '../../../../server/servicios.js';
import { responderError } from '../../../../server/responderError.js';

export async function GET(request, { params }) {
  request.url; // leer la petición evita que Next prerenderice la respuesta
  try {
    const { mascotaId } = await params;
    return Response.json(crearClinica().expedienteDe(mascotaId));
  } catch (error) {
    return responderError(error);
  }
}
