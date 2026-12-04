import { Entidad } from './Entidad.js';
import { textoNoVacio, numeroPositivo, opcionDeLista, fechaValida } from './validar.js';

// Clase abstracta: las subclases dicen su especie y sus vacunas.
export class Mascota extends Entidad {
  #nombre;
  #raza;
  #sexo;
  #fechaNacimiento;
  #peso;
  #duenoId;

  constructor(datos) {
    super(datos);
    if (new.target === Mascota) throw new Error('Mascota es abstracta');
    this.#nombre = textoNoVacio(datos.nombre, 'nombre');
    this.#raza = textoNoVacio(datos.raza, 'raza');
    this.#sexo = opcionDeLista(datos.sexo, ['Macho', 'Hembra'], 'sexo');
    this.#fechaNacimiento = fechaValida(datos.fechaNacimiento, 'fechaNacimiento');
    this.#peso = numeroPositivo(datos.peso, 'peso');
    this.#duenoId = textoNoVacio(datos.duenoId, 'duenoId');
  }

  get nombre() {
    return this.#nombre;
  }

  get raza() {
    return this.#raza;
  }

  get sexo() {
    return this.#sexo;
  }

  get fechaNacimiento() {
    return this.#fechaNacimiento;
  }

  get peso() {
    return this.#peso;
  }

  get duenoId() {
    return this.#duenoId;
  }

  // Edad en años cumplidos.
  get edad() {
    const hoy = new Date();
    const nacio = new Date(this.#fechaNacimiento);
    let anios = hoy.getFullYear() - nacio.getFullYear();
    const aunNoCumple = hoy.getMonth() < nacio.getMonth()
      || (hoy.getMonth() === nacio.getMonth() && hoy.getDate() < nacio.getDate());
    return aunNoCumple ? anios - 1 : anios;
  }

  actualizarPeso(peso) {
    this.#peso = numeroPositivo(peso, 'peso');
  }

  // Método abstracto: cada especie lo redefine.
  vacunasRequeridas() {
    throw new Error('vacunasRequeridas() debe definirse en la subclase');
  }

  toJSON() {
    return {
      ...super.toJSON(),
      nombre: this.#nombre,
      especie: this.especie,
      raza: this.#raza,
      sexo: this.#sexo,
      fechaNacimiento: this.#fechaNacimiento,
      peso: this.#peso,
      duenoId: this.#duenoId,
    };
  }
}
