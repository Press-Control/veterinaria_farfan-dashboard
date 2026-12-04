import { crearClinica } from '../../../../server/servicios.js';
import { responderError } from '../../../../server/responderError.js';
import { leerJSON } from '../../../../server/leerJSON.js';

export async function PUT(request, { params }) {
  try {
    const { id } = await params;
    const cuerpo = await leerJSON(request);
    return Response.json(crearClinica().actualizarVeterinario(id, cuerpo));
  } catch (error) {
    return responderError(error);
  }
}
