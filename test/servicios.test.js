import fs from 'node:fs';
import path from 'node:path';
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

const nuevoCliente = {
  nombre: 'Ana',
  apellidos: 'Pérez',
  telefono: '5551234567',
  email: 'ana@correo.com',
  direccion: 'Calle 1',
};
const nuevaMascota = {
  nombre: 'Luna',
  especie: 'Gato',
  raza: 'Siamés',
  sexo: 'Hembra',
  fechaNacimiento: '2023-05-01',
  peso: 3.2,
  duenoId: 'cli-1',
};

test('crearCliente genera id cli-N+1, sin mascotas, y guarda en el archivo', () => {
  const carpeta = copiarDatos();
  const clinica = new ClinicaService(carpeta);
  const antes = clinica.listarClientes();
  const siguiente = Math.max(...antes.map((c) => Number(c.id.slice(4)))) + 1;
  const cliente = clinica.crearCliente({ ...nuevoCliente, id: 'cli-1', mascotaIds: ['mas-1'] });
  assert.equal(cliente.id, `cli-${siguiente}`);
  assert.deepEqual(cliente.mascotaIds, []);
  assert.equal(new ClinicaService(carpeta).listarClientes().length, antes.length + 1);
});

test('crearCliente rechaza datos inválidos con ValidacionError y no guarda', () => {
  const carpeta = copiarDatos();
  const clinica = new ClinicaService(carpeta);
  const antes = clinica.listarClientes().length;
  assert.throws(() => clinica.crearCliente({ ...nuevoCliente, email: 'malo' }), ValidacionError);
  assert.throws(() => clinica.crearCliente({ ...nuevoCliente, nombre: '' }), ValidacionError);
  assert.equal(clinica.listarClientes().length, antes);
});

test('crearMascota con dueño válido guarda la mascota y la agrega a mascotaIds', () => {
  const carpeta = copiarDatos();
  const clinica = new ClinicaService(carpeta);
  const mascota = clinica.crearMascota(nuevaMascota);
  assert.match(mascota.id, /^mas-\d+$/);
  assert.equal(mascota.especie, 'Gato');
  const recargado = new ClinicaService(carpeta);
  assert.ok(recargado.listarMascotas().some((m) => m.id === mascota.id));
  const dueno = recargado.listarClientes().find((c) => c.id === 'cli-1');
  assert.ok(dueno.mascotaIds.includes(mascota.id));
  assert.ok(dueno.mascotas.some((m) => m.id === mascota.id));
});

test('crearMascota con dueño inexistente lanza NoEncontradoError y no guarda', () => {
  const carpeta = copiarDatos();
  const clinica = new ClinicaService(carpeta);
  const antes = clinica.listarMascotas().length;
  assert.throws(() => clinica.crearMascota({ ...nuevaMascota, duenoId: 'cli-999' }), NoEncontradoError);
  assert.equal(clinica.listarMascotas().length, antes);
});

test('crearMascota rechaza especie o datos inválidos con ValidacionError', () => {
  const clinica = new ClinicaService(copiarDatos());
  assert.throws(() => clinica.crearMascota({ ...nuevaMascota, especie: 'Dragon' }), ValidacionError);
  assert.throws(() => clinica.crearMascota({ ...nuevaMascota, peso: 0 }), ValidacionError);
  assert.throws(() => clinica.crearMascota({ ...nuevaMascota, duenoId: '' }), ValidacionError);
});

test('cambiarEstado aplica una transición válida y la guarda', () => {
  const carpeta = copiarDatos();
  const agenda = new AgendaService(carpeta);
  const { id } = agenda.crearCita(nuevaCita);
  assert.equal(agenda.cambiarEstado(id, 'confirmar').estado, 'Confirmada');
  assert.equal(new AgendaService(carpeta).cambiarEstado(id, 'completar').estado, 'Completada');
  const guardada = new AgendaService(carpeta).listarCitas().find((c) => c.id === id);
  assert.equal(guardada.estado, 'Completada');
});

test('cambiarEstado rechaza una transición inválida con ValidacionError', () => {
  const carpeta = copiarDatos();
  const agenda = new AgendaService(carpeta);
  const { id } = agenda.crearCita(nuevaCita);
  assert.throws(() => agenda.cambiarEstado(id, 'completar'), ValidacionError); // Pendiente -> Completada
  agenda.cambiarEstado(id, 'cancelar');
  assert.throws(() => agenda.cambiarEstado(id, 'confirmar'), ValidacionError); // Cancelada -> Confirmada
  assert.equal(new AgendaService(carpeta).listarCitas().find((c) => c.id === id).estado, 'Cancelada');
});

test('cambiarEstado con cita inexistente lanza NoEncontradoError', () => {
  assert.throws(() => new AgendaService(copiarDatos()).cambiarEstado('cit-999', 'confirmar'), NoEncontradoError);
});

test('cambiarEstado rechaza una acción desconocida o ausente con ValidacionError', () => {
  const agenda = new AgendaService(copiarDatos());
  for (const accion of ['borrar', undefined, 'constructor']) {
    assert.throws(() => agenda.cambiarEstado('cit-1', accion), ValidacionError);
  }
});

test('actualizarCita cambia los campos editables, conserva el estado y guarda', () => {
  const carpeta = copiarDatos();
  const agenda = new AgendaService(carpeta);
  const { id } = agenda.crearCita(nuevaCita);
  agenda.cambiarEstado(id, 'confirmar');
  const editada = agenda.actualizarCita(id, {
    fechaHora: '2027-01-11T12:00:00',
    duracionMin: 45,
    veterinarioId: 'vet-2',
    servicio: 'Cirugia',
    motivo: 'Cambio',
  });
  assert.equal(editada.estado, 'Confirmada');
  assert.equal(editada.mascotaId, 'mas-1');
  assert.equal(editada.duracionMin, 45);
  const guardada = new AgendaService(carpeta).listarCitas().find((c) => c.id === id);
  assert.deepEqual(guardada, editada);
});

test('actualizarCita valida con Cita: motivo vacío, servicio y duración inválidos', () => {
  const agenda = new AgendaService(copiarDatos());
  const { id } = agenda.crearCita(nuevaCita);
  assert.throws(() => agenda.actualizarCita(id, { motivo: ' ' }), ValidacionError);
  assert.throws(() => agenda.actualizarCita(id, { servicio: 'Magia' }), ValidacionError);
  assert.throws(() => agenda.actualizarCita(id, { duracionMin: -5 }), ValidacionError);
  assert.equal(agenda.listarCitas().find((c) => c.id === id).motivo, nuevaCita.motivo);
});

test('actualizarCita no deja editar estado, mascota ni id', () => {
  const agenda = new AgendaService(copiarDatos());
  const { id } = agenda.crearCita(nuevaCita);
  assert.throws(() => agenda.actualizarCita(id, { estado: 'Completada' }), ValidacionError);
  assert.throws(() => agenda.actualizarCita(id, { mascotaId: 'mas-2' }), ValidacionError);
  assert.throws(() => agenda.actualizarCita(id, 'texto'), ValidacionError);
  // reenviar el mismo valor de un campo no editable sí se tolera
  assert.equal(agenda.actualizarCita(id, { estado: 'Pendiente', motivo: 'Otro' }).motivo, 'Otro');
});

test('actualizarCita rechaza citas Completada o Cancelada', () => {
  const agenda = new AgendaService(copiarDatos());
  const { id } = agenda.crearCita(nuevaCita);
  agenda.cambiarEstado(id, 'cancelar');
  assert.throws(() => agenda.actualizarCita(id, { motivo: 'X' }), ValidacionError);
});

test('actualizarCita excluye la propia cita al revisar empalmes', () => {
  const agenda = new AgendaService(copiarDatos());
  const { id } = agenda.crearCita(nuevaCita);
  // se mueve 15 min: se traslapa con su versión anterior, pero eso no es conflicto
  const movida = agenda.actualizarCita(id, { fechaHora: '2027-01-10T10:15:00' });
  assert.equal(movida.fechaHora, '2027-01-10T10:15:00');
  // misma hora y mismo veterinario: guardar sin cambios no choca consigo misma
  assert.equal(agenda.actualizarCita(id, {}).id, id);
});

test('actualizarCita rechaza empalmes con otra cita (409) pero no con canceladas', () => {
  const agenda = new AgendaService(copiarDatos());
  const a = agenda.crearCita(nuevaCita);
  const b = agenda.crearCita({ ...nuevaCita, fechaHora: '2027-01-10T12:00:00' });
  assert.throws(
    () => agenda.actualizarCita(b.id, { fechaHora: '2027-01-10T10:10:00' }),
    (e) => e instanceof ConflictoError && e.statusCode === 409,
  );
  // cambiar de veterinario también se revisa
  const c = agenda.crearCita({ ...nuevaCita, veterinarioId: 'vet-2' });
  assert.throws(() => agenda.actualizarCita(c.id, { veterinarioId: 'vet-1' }), ConflictoError);
  agenda.cambiarEstado(a.id, 'cancelar');
  assert.equal(agenda.actualizarCita(b.id, { fechaHora: '2027-01-10T10:10:00' }).id, b.id);
});

test('actualizarCita con id o veterinario inexistente lanza NoEncontradoError', () => {
  const agenda = new AgendaService(copiarDatos());
  const { id } = agenda.crearCita(nuevaCita);
  assert.throws(() => agenda.actualizarCita('cit-999', {}), NoEncontradoError);
  assert.throws(() => agenda.actualizarCita(id, { veterinarioId: 'vet-999' }), NoEncontradoError);
});

test('actualizarCliente edita campos, valida con Cliente y conserva mascotaIds', () => {
  const carpeta = copiarDatos();
  const clinica = new ClinicaService(carpeta);
  const antes = clinica.listarClientes()[0];
  const editado = clinica.actualizarCliente(antes.id, { telefono: '999', email: 'nuevo@correo.mx', nombre: 'Zoe' });
  assert.equal(editado.telefono, '999');
  assert.equal(editado.nombre, 'Zoe');
  assert.equal(editado.apellidos, antes.apellidos);
  assert.deepEqual(editado.mascotaIds, antes.mascotaIds);
  const guardado = new ClinicaService(carpeta).listarClientes().find((c) => c.id === antes.id);
  assert.equal(guardado.email, 'nuevo@correo.mx');
});

test('actualizarCliente rechaza datos inválidos, campos no editables y ids inexistentes', () => {
  const clinica = new ClinicaService(copiarDatos());
  const { id, email } = clinica.listarClientes()[0];
  assert.throws(() => clinica.actualizarCliente(id, { email: 'sin-arroba' }), ValidacionError);
  assert.throws(() => clinica.actualizarCliente(id, { direccion: '  ' }), ValidacionError);
  assert.throws(() => clinica.actualizarCliente(id, { mascotaIds: [] }), ValidacionError);
  assert.throws(() => clinica.actualizarCliente('cli-999', {}), NoEncontradoError);
  assert.equal(clinica.listarClientes()[0].email, email);
});

test('actualizarMascota edita nombre, raza, peso, fecha y sexo; no cambia especie ni dueño', () => {
  const carpeta = copiarDatos();
  const clinica = new ClinicaService(carpeta);
  const antes = clinica.listarMascotas()[0];
  const editada = clinica.actualizarMascota(antes.id, {
    nombre: 'Rocky', raza: 'Mestizo', peso: 30.2, fechaNacimiento: '2020-01-02', sexo: antes.sexo === 'Macho' ? 'Hembra' : 'Macho',
  });
  assert.equal(editada.nombre, 'Rocky');
  assert.equal(editada.peso, 30.2);
  assert.equal(editada.especie, antes.especie);
  assert.equal(editada.duenoId, antes.duenoId);
  const guardada = new ClinicaService(carpeta).listarMascotas().find((m) => m.id === antes.id);
  assert.deepEqual(guardada, editada);
  assert.throws(() => clinica.actualizarMascota(antes.id, { especie: 'Gato' }), ValidacionError);
  assert.throws(() => clinica.actualizarMascota(antes.id, { duenoId: 'cli-2' }), ValidacionError);
});

test('actualizarMascota valida peso, sexo y fecha; 404 si no existe', () => {
  const clinica = new ClinicaService(copiarDatos());
  const { id } = clinica.listarMascotas()[0];
  assert.throws(() => clinica.actualizarMascota(id, { peso: 0 }), ValidacionError);
  assert.throws(() => clinica.actualizarMascota(id, { peso: '5' }), ValidacionError);
  assert.throws(() => clinica.actualizarMascota(id, { sexo: 'X' }), ValidacionError);
  assert.throws(() => clinica.actualizarMascota(id, { fechaNacimiento: 'ayer' }), ValidacionError);
  assert.throws(() => clinica.actualizarMascota('mas-999', {}), NoEncontradoError);
});

test('actualizarVeterinario edita especialidad, horario y disponible; valida y no toca cédula', () => {
  const carpeta = copiarDatos();
  const clinica = new ClinicaService(carpeta);
  const antes = clinica.listarVeterinarios()[0];
  const editado = clinica.actualizarVeterinario(antes.id, {
    especialidad: 'Dermatología', horario: 'Lun-Mie 8-14', disponible: !antes.disponible,
  });
  assert.equal(editado.especialidad, 'Dermatología');
  assert.equal(editado.disponible, !antes.disponible);
  assert.equal(editado.cedula, antes.cedula);
  const guardado = new ClinicaService(carpeta).listarVeterinarios().find((v) => v.id === antes.id);
  assert.deepEqual(guardado, editado);
  assert.throws(() => clinica.actualizarVeterinario(antes.id, { disponible: 'si' }), ValidacionError);
  assert.throws(() => clinica.actualizarVeterinario(antes.id, { horario: '' }), ValidacionError);
  assert.throws(() => clinica.actualizarVeterinario(antes.id, { cedula: 'X' }), ValidacionError);
  assert.throws(() => clinica.actualizarVeterinario('vet-999', {}), NoEncontradoError);
});

const nuevaConsulta = {
  citaId: 'cit-3',
  fecha: '2027-01-05',
  diagnostico: 'Dermatitis leve',
  peso: 4.2,
  temperatura: 38.4,
  receta: ['Champú medicado · cada 3 días', ' Antihistamínico · 5 días '],
};
const nuevaVacuna = {
  vacuna: 'Rabia',
  fechaAplicacion: '2027-01-05',
  proximaDosis: '2028-01-05',
  veterinarioId: 'vet-1',
};

test('registrarConsulta crea el expediente de una mascota sin él, con id exp-<n> y con-<n>', () => {
  const carpeta = copiarDatos();
  const clinica = new ClinicaService(carpeta);
  const consulta = clinica.registrarConsulta('mas-3', nuevaConsulta);
  assert.equal(consulta.id, 'con-4'); // en los datos semilla hay con-1..con-3
  assert.deepEqual(consulta.receta, ['Champú medicado · cada 3 días', 'Antihistamínico · 5 días']);
  const exp = new ClinicaService(carpeta).expedienteDe('mas-3');
  assert.equal(exp.id, 'exp-5'); // los datos semilla llegan hasta exp-4 (máximo + 1)
  assert.equal(exp.consultas.length, 1);
  assert.deepEqual(exp.consultas[0], consulta);
});

test('registrarConsulta agrega al expediente existente sin duplicarlo ni tocar lo anterior', () => {
  const carpeta = copiarDatos();
  const clinica = new ClinicaService(carpeta);
  const antes = clinica.expedienteDe('mas-1');
  const { id: citaId } = new AgendaService(carpeta).crearCita({ ...nuevaCita, mascotaId: 'mas-1' });
  clinica.registrarConsulta('mas-1', { ...nuevaConsulta, citaId, receta: undefined });
  const despues = new ClinicaService(carpeta).expedienteDe('mas-1');
  assert.equal(despues.id, antes.id);
  assert.equal(despues.consultas.length, antes.consultas.length + 1);
  assert.deepEqual(despues.consultas.slice(0, antes.consultas.length), antes.consultas);
  assert.deepEqual(despues.consultas.at(-1).receta, []);
  const guardados = JSON.parse(fs.readFileSync(path.join(carpeta, 'consultas.json'), 'utf-8'));
  assert.equal(guardados.filter((e) => e.mascotaId === 'mas-1').length, 1);
});

test('registrarConsulta valida los datos y la cita', () => {
  const carpeta = copiarDatos();
  const clinica = new ClinicaService(carpeta);
  const antes = fs.readFileSync(path.join(carpeta, 'consultas.json'), 'utf-8');
  assert.throws(() => clinica.registrarConsulta('mas-3', { ...nuevaConsulta, diagnostico: '' }), ValidacionError);
  assert.throws(() => clinica.registrarConsulta('mas-3', { ...nuevaConsulta, peso: 0 }), ValidacionError);
  assert.throws(() => clinica.registrarConsulta('mas-3', { ...nuevaConsulta, temperatura: 'x' }), ValidacionError);
  assert.throws(() => clinica.registrarConsulta('mas-3', { ...nuevaConsulta, fecha: 'ayer' }), ValidacionError);
  assert.throws(() => clinica.registrarConsulta('mas-3', { ...nuevaConsulta, receta: 'texto' }), ValidacionError);
  assert.throws(() => clinica.registrarConsulta('mas-3', { ...nuevaConsulta, receta: [' '] }), ValidacionError);
  assert.throws(() => clinica.registrarConsulta('mas-3', { ...nuevaConsulta, citaId: undefined }), ValidacionError);
  assert.throws(() => clinica.registrarConsulta('mas-3', { ...nuevaConsulta, citaId: 'cit-5' }), ValidacionError); // de otra mascota
  assert.throws(() => clinica.registrarConsulta('mas-4', { ...nuevaConsulta, citaId: 'cit-4' }), ValidacionError); // cancelada
  assert.throws(() => clinica.registrarConsulta('mas-3', 'texto'), ValidacionError);
  assert.throws(() => clinica.registrarConsulta('mas-3', { ...nuevaConsulta, citaId: 'cit-999' }), NoEncontradoError);
  assert.throws(() => clinica.registrarConsulta('mas-999', nuevaConsulta), NoEncontradoError);
  assert.equal(fs.readFileSync(path.join(carpeta, 'consultas.json'), 'utf-8'), antes);
});

test('registrarConsulta rechaza una segunda consulta para la misma cita con ConflictoError', () => {
  const clinica = new ClinicaService(copiarDatos());
  clinica.registrarConsulta('mas-3', nuevaConsulta);
  assert.throws(() => clinica.registrarConsulta('mas-3', nuevaConsulta), ConflictoError);
  // cit-1 ya tiene la consulta con-1 en los datos semilla
  assert.throws(() => clinica.registrarConsulta('mas-1', { ...nuevaConsulta, citaId: 'cit-1' }), ConflictoError);
});

test('registrarVacuna crea el expediente nuevo y agrega a uno existente', () => {
  const carpeta = copiarDatos();
  const clinica = new ClinicaService(carpeta);
  const nueva = clinica.registrarVacuna('mas-6', nuevaVacuna);
  assert.match(nueva.id, /^vac-\d+$/);
  const exp6 = new ClinicaService(carpeta).expedienteDe('mas-6');
  assert.equal(exp6.vacunas.length, 1);
  assert.match(exp6.id, /^exp-\d+$/);

  const antes = clinica.expedienteDe('mas-1');
  const otra = clinica.registrarVacuna('mas-1', { ...nuevaVacuna, vacuna: 'Moquillo' });
  assert.notEqual(otra.id, nueva.id);
  const despues = new ClinicaService(carpeta).expedienteDe('mas-1');
  assert.equal(despues.id, antes.id);
  assert.equal(despues.vacunas.length, antes.vacunas.length + 1);
  assert.deepEqual(despues.vacunas.at(-1), otra);
});

test('registrarVacuna valida con RegistroVacuna y revisa mascota y veterinario', () => {
  const carpeta = copiarDatos();
  const clinica = new ClinicaService(carpeta);
  const antes = fs.readFileSync(path.join(carpeta, 'consultas.json'), 'utf-8');
  assert.throws(() => clinica.registrarVacuna('mas-6', { ...nuevaVacuna, vacuna: '' }), ValidacionError);
  assert.throws(() => clinica.registrarVacuna('mas-6', { ...nuevaVacuna, proximaDosis: undefined }), ValidacionError);
  assert.throws(() => clinica.registrarVacuna('mas-6', { ...nuevaVacuna, fechaAplicacion: 'x' }), ValidacionError);
  assert.throws(() => clinica.registrarVacuna('mas-6', { ...nuevaVacuna, proximaDosis: '2026-01-01' }), ValidacionError);
  assert.throws(() => clinica.registrarVacuna('mas-6', { ...nuevaVacuna, veterinarioId: 'vet-999' }), NoEncontradoError);
  assert.throws(() => clinica.registrarVacuna('mas-999', nuevaVacuna), NoEncontradoError);
  assert.equal(fs.readFileSync(path.join(carpeta, 'consultas.json'), 'utf-8'), antes);
});
