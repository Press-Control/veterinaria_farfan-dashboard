import { Mascota } from './Mascota.js';

export class Perro extends Mascota {
  get especie() {
    return 'Perro';
  }

  vacunasRequeridas() {
    return ['Rabia', 'Parvovirus', 'Moquillo'];
  }
}
