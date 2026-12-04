import { crearClinica } from '../../../server/servicios.js';
import { responderError } from '../../../server/responderError.js';
import { leerJSON } from '../../../server/leerJSON.js';

export async function GET(request) {
  request.url; // leer la petición evita que Next prerenderice la respuesta
  try {
    return Response.json(crearClinica().listarClientes());
  } catch (error) {
    return responderError(error);
  }
}

export async function POST(request) {
  try {
    const datos = await leerJSON(request);
    return Response.json(crearClinica().crearCliente(datos), { status: 201 });
  } catch (error) {
    return responderError(error);
  }
}
