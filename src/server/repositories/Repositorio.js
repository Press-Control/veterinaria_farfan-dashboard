import fs from 'node:fs';
import { NoEncontradoError } from '../errors/NoEncontradoError.js';

// Lee y escribe una lista de objetos en un archivo JSON.
export class Repositorio {
  #archivo;

  constructor(archivo) {
    this.#archivo = archivo;
  }

  listar() {
    return JSON.parse(fs.readFileSync(this.#archivo, 'utf-8'));
  }

  buscarPorId(id) {
    const encontrado = this.listar().find((item) => item.id === id);
    if (!encontrado) throw new NoEncontradoError(`No existe el registro ${id}`);
    return encontrado;
  }

  // Agrega un registro nuevo al final del archivo.
  agregar(item) {
    const lista = this.listar();
    lista.push(item);
    this.#escribir(lista);
    return item;
  }

  // Reemplaza el registro que tenga el mismo id.
  guardar(item) {
    const lista = this.listar();
    const indice = lista.findIndex((x) => x.id === item.id);
    if (indice === -1) throw new NoEncontradoError(`No existe el registro ${item.id}`);
    lista[indice] = item;
    this.#escribir(lista);
    return item;
  }

  // Escribe en un .tmp y lo renombra, así un corte no deja el JSON roto.
  #escribir(lista) {
    const temporal = `${this.#archivo}.tmp`;
    fs.writeFileSync(temporal, JSON.stringify(lista, null, 2) + '\n');
    fs.renameSync(temporal, this.#archivo);
  }
}
