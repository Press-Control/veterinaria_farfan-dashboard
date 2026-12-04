import path from 'node:path';
import { AgendaService } from './services/AgendaService.js';
import { ClinicaService } from './services/ClinicaService.js';

// Carpeta con los JSON: DATA_DIR (para pruebas) o data/ en la raíz del proyecto.
function carpetaDatos() {
  return process.env.DATA_DIR ?? path.join(process.cwd(), 'data');
}

// Los servicios se crean en cada petición para leer siempre los JSON actuales.
export function crearAgenda() {
  return new AgendaService(carpetaDatos());
}

export function crearClinica() {
  return new ClinicaService(carpetaDatos());
}
