import { VetError } from './VetError.js';

// Conflicto con el estado actual (p. ej. cita empalmada) (409).
export class ConflictoError extends VetError {
  constructor(mensaje) {
    super(mensaje, 409);
  }
}
