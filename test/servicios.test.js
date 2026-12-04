import { test } from 'node:test';
import assert from 'node:assert/strict';
import { copiarDatos } from './copiarDatos.js';
import { AgendaService } from '../src/server/services/AgendaService.js';
import { ClinicaService } from '../src/server/services/ClinicaService.js';
import { ConflictoError } from '../src/server/errors/ConflictoError.js';
import { NoEncontradoError } from '../src/server/errors/NoEncontradoError.js';
import { ValidacionError } from '../src/server/errors/ValidacionError.js';

const nuevaCita = {
  fechaHora: '2027-01-10T10:00:00',
  duracionMin: 30,
  mascotaId: 'mas-1',
  veterinarioId: 'vet-1',
  servicio: 'ConsultaGeneral',
  motivo: 'Revisión',
};

test('listarCitas devuelve las citas de citas.json', () => {
  const citas = new AgendaService(copiarDatos()).listarCitas();
  assert.ok(citas.length > 0);
  assert.equal(citas[0].id, 'cit-1');
});

test('crearCita genera id, estado Pendiente y guarda en el archivo', () => {
  const carpeta = copiarDatos();
  const agenda = new AgendaService(carpeta);
  const antes = agenda.listarCitas().length;
  const cita = agenda.crearCita(nuevaCita);
  assert.equal(cita.estado, 'Pendiente');
  assert.match(cita.id, /^cit-\d+$/);
  assert.equal(new AgendaService(carpeta).listarCitas().length, antes + 1);
});

test('crearCita rechaza un empalme con ConflictoError (409)', () => {
  const agenda = new AgendaService(copiarDatos());
  agenda.crearCita(nuevaCita);
  assert.throws(
    () => agenda.crearCita({ ...nuevaCita, fechaHora: '2027-01-10T10:15:00' }),
    (e) => e instanceof ConflictoError && e.statusCode === 409,
  );
});

test('crearCita rechaza datos inválidos con ValidacionError', () => {
  const agenda = new AgendaService(copiarDatos());
  assert.throws(() => agenda.crearCita({ ...nuevaCita, motivo: '' }), ValidacionError);
});

test('listarClientes incluye el arreglo mascotas con objetos', () => {
  const [cliente] = new ClinicaService(copiarDatos()).listarClientes();
  assert.equal(cliente.mascotas.length, cliente.mascotaIds.length);
  assert.equal(cliente.mascotas[0].id, cliente.mascotaIds[0]);
});

test('listarMascotas y listarVeterinarios devuelven datos', () => {
  const clinica = new ClinicaService(copiarDatos());
  assert.ok(clinica.listarMascotas().length > 0);
  assert.equal(typeof clinica.listarVeterinarios()[0].disponible, 'boolean');
});

test('expedienteDe devuelve consultas y vacunas', () => {
  const exp = new ClinicaService(copiarDatos()).expedienteDe('mas-1');
  assert.equal(exp.mascotaId, 'mas-1');
  assert.ok(exp.consultas.length > 0);
  assert.ok(Array.isArray(exp.vacunas));
});

test('expedienteDe lanza NoEncontradoError si la mascota no existe', () => {
  assert.throws(() => new ClinicaService(copiarDatos()).expedienteDe('zzz'), NoEncontradoError);
});
