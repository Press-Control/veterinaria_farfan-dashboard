// Error base del sistema: lleva el código HTTP que se responderá.
export class VetError extends Error {
  #statusCode;

  constructor(mensaje, statusCode = 500) {
    super(mensaje);
    this.name = this.constructor.name;
    this.#statusCode = statusCode;
  }

  get statusCode() {
    return this.#statusCode;
  }
}
