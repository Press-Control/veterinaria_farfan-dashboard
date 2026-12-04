import { Mascota } from './Mascota.js';

export class Gato extends Mascota {
  get especie() {
    return 'Gato';
  }

  vacunasRequeridas() {
    return ['Rabia', 'Triple felina'];
  }
}
