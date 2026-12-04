import { crearClinica } from '../../../../../server/servicios.js';
import { responderError } from '../../../../../server/responderError.js';
import { leerJSON } from '../../../../../server/leerJSON.js';

export async function POST(request, { params }) {
  try {
    const { mascotaId } = await params;
    const datos = await leerJSON(request);
    return Response.json(crearClinica().registrarConsulta(mascotaId, datos), { status: 201 });
  } catch (error) {
    return responderError(error);
  }
}
