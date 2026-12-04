import { Perro } from './Perro.js';
import { Gato } from './Gato.js';
import { Exotico } from './Exotico.js';
import { ValidacionError } from '../errors/ValidacionError.js';

const clases = { Perro, Gato, Exotico };

// Fábrica: elige la subclase según la especie del JSON.
export function crearMascota(obj) {
  const Clase = clases[obj.especie];
  if (!Clase) throw new ValidacionError('especie debe ser Perro, Gato o Exotico');
  return new Clase(obj);
}
