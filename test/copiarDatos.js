import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

// Copia data/ a una carpeta temporal para no ensuciar los datos reales.
export function copiarDatos() {
  const carpeta = fs.mkdtempSync(path.join(os.tmpdir(), 'datos-'));
  fs.cpSync(path.join(process.cwd(), 'data'), carpeta, { recursive: true });
  return carpeta;
}
