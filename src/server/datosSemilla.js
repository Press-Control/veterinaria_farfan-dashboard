import fs from 'node:fs';
import path from 'node:path';

let preparado = false;

// Copia a destino los .json de origen que falten (nunca sobrescribe).
export function copiarSemilla(origen, destino) {
  fs.mkdirSync(destino, { recursive: true });
  for (const nombre of fs.readdirSync(origen)) {
    if (!nombre.endsWith('.json')) continue;
    const archivo = path.join(destino, nombre);
    if (!fs.existsSync(archivo)) fs.copyFileSync(path.join(origen, nombre), archivo);
  }
}

// Con DATA_DIR, siembra esa carpeta desde <raíz>/data una sola vez por proceso.
export function prepararDatos() {
  if (preparado) return;
  preparado = true;
  const destino = process.env.DATA_DIR;
  if (destino) copiarSemilla(path.join(process.cwd(), 'data'), destino);
}
