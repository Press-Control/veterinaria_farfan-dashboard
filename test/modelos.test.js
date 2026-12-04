import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { ValidacionError } from '../src/server/errors/ValidacionError.js';
import { Persona } from '../src/server/models/Persona.js';
import { Mascota } from '../src/server/models/Mascota.js';
import { Cliente } from '../src/server/models/Cliente.js';
import { Veterinario } from '../src/server/models/Veterinario.js';
import { Cita } from '../src/server/models/Cita.js';
import { Perro } from '../src/server/models/Perro.js';
import { Gato } from '../src/server/models/Gato.js';
import { Exotico } from '../src/server/models/Exotico.js';
import { Expediente } from '../src/server/models/Expediente.js';
import { crearMascota } from '../src/server/models/crearMascota.js';

const leer = (nombre) => JSON.parse(fs.readFileSync(new URL(`../data/${nombre}.json`, import.meta.url), 'utf-8'));

const datosCita = {
  id: 'cit-t', fechaCreacion: '2026-11-01T09:00:00', fechaHora: '2026-12-05T10:00:00',
  duracionMin: 30, mascotaId: 'mas-1', veterinarioId: 'vet-1',
  servicio: 'ConsultaGeneral', motivo: 'Revisión', estado: 'Pendiente',
};

test('las clases cargan todos los JSON de backend/data y toJSON los devuelve igual', () => {
  const casos = [
    ['clientes', (o) => Cliente.desdeJSON(o)],
    ['mascotas', crearMascota],
    ['veterinarios', (o) => Veterinario.desdeJSON(o)],
    ['citas', (o) => Cita.desdeJSON(o)],
    ['consultas', (o) => Expediente.desdeJSON(o)],
  ];
  for (const [archivo, crear] of casos) {
    for (const registro of leer(archivo)) {
      assert.deepEqual(crear(registro).toJSON(), registro, `${archivo}/${registro.id}`);
    }
  }
});

test('las clases abstractas no se pueden instanciar', () => {
  assert.throws(() => new Persona({ id: 'x', nombre: 'a', apellidos: 'b' }), /abstracta/);
  assert.throws(() => new Mascota({ id: 'x' }), /abstracta/);
});

test('datos inválidos lanzan ValidacionError', () => {
  const cliente = leer('clientes')[0];
  const mascota = leer('mascotas')[0];
  assert.throws(() => Cliente.desdeJSON({ ...cliente, email: 'sin-arroba' }), ValidacionError);
  assert.throws(() => Cliente.desdeJSON({ ...cliente, nombre: '  ' }), ValidacionError);
  assert.throws(() => crearMascota({ ...mascota, peso: -1 }), ValidacionError);
  assert.throws(() => crearMascota({ ...mascota, sexo: 'X' }), ValidacionError);
  assert.throws(() => crearMascota({ ...mascota, especie: 'Dragon' }), ValidacionError);
  assert.throws(() => Cita.desdeJSON({ ...datosCita, servicio: 'Magia' }), ValidacionError);
  assert.throws(() => Cita.desdeJSON({ ...datosCita, fechaHora: 'mañana' }), ValidacionError);
});

test('Cliente agrega y quita mascotas validando', () => {
  const cliente = Cliente.desdeJSON(leer('clientes')[0]);
  cliente.agregarMascota('mas-9');
  assert.ok(cliente.mascotaIds.includes('mas-9'));
  assert.throws(() => cliente.agregarMascota('mas-9'), ValidacionError);
  cliente.quitarMascota('mas-9');
  assert.throws(() => cliente.quitarMascota('mas-9'), ValidacionError);
});

test('vacunasRequeridas cambia según la especie (polimorfismo)', () => {
  const mascotas = leer('mascotas').map(crearMascota);
  const porEspecie = (clase) => mascotas.find((m) => m instanceof clase);
  assert.ok(porEspecie(Perro).vacunasRequeridas().includes('Parvovirus'));
  assert.ok(porEspecie(Gato).vacunasRequeridas().includes('Triple felina'));
  assert.deepEqual(porEspecie(Exotico).vacunasRequeridas(), []);
});

test('la edad se calcula en años cumplidos', () => {
  const mascota = crearMascota({ ...leer('mascotas')[0], fechaNacimiento: '2000-01-01' });
  assert.equal(mascota.edad, new Date().getFullYear() - 2000);
});

test('Cita sigue el ciclo de estados', () => {
  const cita = Cita.desdeJSON(datosCita);
  assert.throws(() => cita.completar(), ValidacionError);
  cita.confirmar();
  assert.equal(cita.estado, 'Confirmada');
  cita.completar();
  assert.equal(cita.estado, 'Completada');
  assert.throws(() => cita.cancelar(), ValidacionError);
});

test('seEmpalmaCon detecta traslapes del mismo veterinario', () => {
  const base = Cita.desdeJSON(datosCita); // 10:00 a 10:30
  const otra = (cambios) => Cita.desdeJSON({ ...datosCita, id: 'cit-o', ...cambios });
  assert.equal(base.seEmpalmaCon(otra({ fechaHora: '2026-12-05T10:15:00' })), true);
  assert.equal(base.seEmpalmaCon(otra({ fechaHora: '2026-12-05T10:30:00' })), false);
  assert.equal(base.seEmpalmaCon(otra({ veterinarioId: 'vet-2' })), false);
  assert.equal(base.seEmpalmaCon(otra({ estado: 'Cancelada' })), false);
});
