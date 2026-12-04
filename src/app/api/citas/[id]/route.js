import { crearAgenda } from '../../../../server/servicios.js';
import { responderError } from '../../../../server/responderError.js';
import { leerJSON } from '../../../../server/leerJSON.js';

export async function PATCH(request, { params }) {
  try {
    const { id } = await params;
    const cuerpo = await leerJSON(request);
    return Response.json(crearAgenda().cambiarEstado(id, cuerpo?.accion));
  } catch (error) {
    return responderError(error);
  }
}

export async function PUT(request, { params }) {
  try {
    const { id } = await params;
    const cuerpo = await leerJSON(request);
    return Response.json(crearAgenda().actualizarCita(id, cuerpo));
  } catch (error) {
    return responderError(error);
  }
}
