import { ValidacionError } from '../errors/ValidacionError.js';

// Arma el objeto para una edición: los datos actuales más los campos editables
// que vengan en "cambios". El resultado se pasa por la clase para validarlo.
// Un campo no editable se ignora si trae el mismo valor que ya tiene (así el
// cliente puede reenviar el objeto completo); si trae otro valor, es un error.
export function mezclar(actual, cambios, editables) {
  if (cambios === null || typeof cambios !== 'object' || Array.isArray(cambios)) {
    throw new ValidacionError('El cuerpo debe ser un objeto JSON');
  }
  const resultado = { ...actual };
  for (const [campo, valor] of Object.entries(cambios)) {
    if (editables.includes(campo)) {
      resultado[campo] = valor;
    } else if (JSON.stringify(valor) !== JSON.stringify(actual[campo])) {
      throw new ValidacionError(`${campo} no se puede editar`);
    }
  }
  return resultado;
}
