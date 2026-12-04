import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { Repositorio } from '../src/server/repositories/Repositorio.js';
import { NoEncontradoError } from '../src/server/errors/NoEncontradoError.js';

// Crea un repositorio sobre un archivo temporal para no tocar backend/data.
function crearRepositorio() {
  const carpeta = fs.mkdtempSync(path.join(os.tmpdir(), 'repo-'));
  const archivo = path.join(carpeta, 'datos.json');
  fs.writeFileSync(archivo, JSON.stringify([{ id: 'a', nombre: 'Uno' }]));
  return new Repositorio(archivo);
}

test('listar y buscarPorId devuelven los datos del archivo', () => {
  const repo = crearRepositorio();
  assert.equal(repo.listar().length, 1);
  assert.equal(repo.buscarPorId('a').nombre, 'Uno');
});

test('buscarPorId lanza NoEncontradoError si no existe', () => {
  assert.throws(() => crearRepositorio().buscarPorId('zzz'), NoEncontradoError);
});

test('agregar y guardar persisten en el archivo', () => {
  const repo = crearRepositorio();
  repo.agregar({ id: 'b', nombre: 'Dos' });
  repo.guardar({ id: 'b', nombre: 'Dos editado' });
  assert.equal(repo.listar().length, 2);
  assert.equal(repo.buscarPorId('b').nombre, 'Dos editado');
  assert.throws(() => repo.guardar({ id: 'nada' }), NoEncontradoError);
});

test('agregar deja JSON válido y no deja el .tmp', () => {
  const carpeta = fs.mkdtempSync(path.join(os.tmpdir(), 'repo-'));
  const archivo = path.join(carpeta, 'datos.json');
  fs.writeFileSync(archivo, '[]');
  new Repositorio(archivo).agregar({ id: 'a' });
  assert.deepEqual(JSON.parse(fs.readFileSync(archivo, 'utf-8')), [{ id: 'a' }]);
  assert.equal(fs.existsSync(`${archivo}.tmp`), false);
});
