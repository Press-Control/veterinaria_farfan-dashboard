import { Persona } from './Persona.js';
import { textoNoVacio } from './validar.js';

// Clase abstracta: persona que trabaja en la clínica.
export class Empleado extends Persona {
  #horario;

  constructor(datos) {
    super(datos);
    if (new.target === Empleado) throw new Error('Empleado es abstracta');
    this.#horario = textoNoVacio(datos.horario, 'horario');
  }

  get horario() {
    return this.#horario;
  }

  toJSON() {
    return { ...super.toJSON(), horario: this.#horario };
  }
}
