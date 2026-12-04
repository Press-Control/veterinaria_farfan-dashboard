import { VetError } from './VetError.js';

// No se encontró el recurso (404).
export class NoEncontradoError extends VetError {
  constructor(mensaje) {
    super(mensaje, 404);
  }
}
