import { Mascota } from './Mascota.js';

export class Exotico extends Mascota {
  get especie() {
    return 'Exotico';
  }

  // Las aves y otros exóticos no llevan vacunas fijas.
  vacunasRequeridas() {
    return [];
  }
}
