import { test } from 'node:test';
import assert from 'node:assert/strict';
import { VetError } from '../src/server/errors/VetError.js';
import { ValidacionError } from '../src/server/errors/ValidacionError.js';
import { NoEncontradoError } from '../src/server/errors/NoEncontradoError.js';
import { ConflictoError } from '../src/server/errors/ConflictoError.js';

test('cada error trae su código HTTP', () => {
  assert.equal(new VetError('x').statusCode, 500);
  assert.equal(new ValidacionError('x').statusCode, 400);
  assert.equal(new NoEncontradoError('x').statusCode, 404);
  assert.equal(new ConflictoError('x').statusCode, 409);
});

test('los errores heredan de VetError y de Error', () => {
  const error = new NoEncontradoError('no está');
  assert.ok(error instanceof VetError);
  assert.ok(error instanceof Error);
  assert.equal(error.message, 'no está');
  assert.equal(error.name, 'NoEncontradoError');
});
