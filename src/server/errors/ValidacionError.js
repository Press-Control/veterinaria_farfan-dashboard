import { VetError } from './VetError.js';

// Dato inválido en la petición (400).
export class ValidacionError extends VetError {
  constructor(mensaje) {
    super(mensaje, 400);
  }
}
