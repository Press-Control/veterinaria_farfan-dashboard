import { test } from 'node:test';
import assert from 'node:assert/strict';
import { copiarDatos } from './copiarDatos.js';
import { GET as getClientes, POST as postCliente } from '../src/app/api/clientes/route.js';
import { GET as getMascotas, POST as postMascota } from '../src/app/api/mascotas/route.js';
import { GET as getVeterinarios } from '../src/app/api/veterinarios/route.js';
import { GET as getCitas, POST as postCita } from '../src/app/api/citas/route.js';
import { PATCH as patchCita, PUT as putCita } from '../src/app/api/citas/[id]/route.js';
import { PUT as putCliente } from '../src/app/api/clientes/[id]/route.js';
import { PUT as putMascota } from '../src/app/api/mascotas/[id]/route.js';
import { PUT as putVeterinario } from '../src/app/api/veterinarios/[id]/route.js';
import { POST as postConsulta } from '../src/app/api/historial/[mascotaId]/consultas/route.js';
import { POST as postVacuna } from '../src/app/api/historial/[mascotaId]/vacunas/route.js';
import { GET as getHistorial } from '../src/app/api/historial/[mascotaId]/route.js';

// Todas las rutas leen y escriben en una copia temporal de data/.
process.env.DATA_DIR = copiarDatos();

const url = 'http://localhost/api';
const cita = {
  fechaHora: '2027-02-01T09:00:00',
  duracionMin: 30,
  mascotaId: 'mas-1',
  veterinarioId: 'vet-1',
  servicio: 'Cirugia',
  motivo: 'Prueba',
};
const enviar = (cuerpo) =>
  postCita(new Request(`${url}/citas`, { method: 'POST', body: cuerpo }));

test('GET de clientes, mascotas, veterinarios y citas responden 200 con listas', async () => {
  for (const GET of [getClientes, getMascotas, getVeterinarios, getCitas]) {
    const res = await GET(new Request(url));
    assert.equal(res.status, 200);
    assert.ok(Array.isArray(await res.json()));
  }
});

test('POST /citas responde 201 y luego 409 si se empalma', async () => {
  const creada = await enviar(JSON.stringify(cita));
  assert.equal(creada.status, 201);
  const choque = await enviar(JSON.stringify(cita));
  assert.equal(choque.status, 409);
  assert.ok((await choque.json()).error);
});

test('POST /citas responde 400 con datos inválidos o JSON roto', async () => {
  assert.equal((await enviar(JSON.stringify({ ...cita, motivo: '' }))).status, 400);
  assert.equal((await enviar('no es json')).status, 400);
});

test('GET /historial/[mascotaId] responde 200 y 404', async () => {
  const get = (id) => getHistorial(new Request(url), { params: Promise.resolve({ mascotaId: id }) });
  const ok = await get('mas-1');
  assert.equal(ok.status, 200);
  assert.equal((await ok.json()).mascotaId, 'mas-1');
  assert.equal((await get('zzz')).status, 404);
});

const json = (metodo, cuerpo) => new Request(url, { method: metodo, body: cuerpo });

test('POST /clientes responde 201, y 400 con datos inválidos o JSON roto', async () => {
  const cliente = { nombre: 'Ana', apellidos: 'Pérez', telefono: '555', email: 'a@b.co', direccion: 'Calle 1' };
  const ok = await postCliente(json('POST', JSON.stringify(cliente)));
  assert.equal(ok.status, 201);
  assert.match((await ok.json()).id, /^cli-\d+$/);
  assert.equal((await postCliente(json('POST', JSON.stringify({ ...cliente, email: 'x' })))).status, 400);
  assert.equal((await postCliente(json('POST', 'no es json'))).status, 400);
});

test('POST /mascotas responde 201, 404 con dueño inexistente y 400 con especie inválida', async () => {
  const mascota = {
    nombre: 'Luna', especie: 'Gato', raza: 'Siamés', sexo: 'Hembra',
    fechaNacimiento: '2023-05-01', peso: 3.2, duenoId: 'cli-1',
  };
  assert.equal((await postMascota(json('POST', JSON.stringify(mascota)))).status, 201);
  assert.equal((await postMascota(json('POST', JSON.stringify({ ...mascota, duenoId: 'cli-999' })))).status, 404);
  assert.equal((await postMascota(json('POST', JSON.stringify({ ...mascota, especie: 'Dragon' })))).status, 400);
});

test('PATCH /citas/[id] responde 200, 400 por transición inválida y 404 si no existe', async () => {
  const creada = await (await enviar(JSON.stringify({ ...cita, fechaHora: '2027-03-01T09:00:00' }))).json();
  const patch = (id, cuerpo) => patchCita(json('PATCH', cuerpo), { params: Promise.resolve({ id }) });
  const ok = await patch(creada.id, JSON.stringify({ accion: 'confirmar' }));
  assert.equal(ok.status, 200);
  assert.equal((await ok.json()).estado, 'Confirmada');
  assert.equal((await patch(creada.id, JSON.stringify({ accion: 'confirmar' }))).status, 400);
  assert.equal((await patch(creada.id, JSON.stringify({ accion: 'borrar' }))).status, 400);
  assert.equal((await patch(creada.id, 'no es json')).status, 400);
  assert.equal((await patch('cit-999', JSON.stringify({ accion: 'confirmar' }))).status, 404);
});

test('PUT /citas/[id] responde 200, 400, 404 y 409', async () => {
  const a = await (await enviar(JSON.stringify({ ...cita, fechaHora: '2027-04-01T09:00:00' }))).json();
  const b = await (await enviar(JSON.stringify({ ...cita, fechaHora: '2027-04-01T11:00:00' }))).json();
  const put = (id, cuerpo) => putCita(json('PUT', cuerpo), { params: Promise.resolve({ id }) });
  const ok = await put(a.id, JSON.stringify({ motivo: 'Editada', fechaHora: '2027-04-01T09:15:00' }));
  assert.equal(ok.status, 200);
  assert.equal((await ok.json()).motivo, 'Editada');
  assert.equal((await put(a.id, JSON.stringify({ motivo: '' }))).status, 400);
  assert.equal((await put(a.id, JSON.stringify({ estado: 'Cancelada' }))).status, 400);
  assert.equal((await put(a.id, 'no es json')).status, 400);
  assert.equal((await put('cit-999', JSON.stringify({}))).status, 404);
  assert.equal((await put(b.id, JSON.stringify({ fechaHora: '2027-04-01T09:10:00' }))).status, 409);
});

test('PUT /clientes, /mascotas y /veterinarios responden 200, 400 y 404', async () => {
  const put = (PUT, id, cuerpo) => PUT(json('PUT', cuerpo), { params: Promise.resolve({ id }) });
  const c = await put(putCliente, 'cli-1', JSON.stringify({ telefono: '123' }));
  assert.equal(c.status, 200);
  assert.equal((await c.json()).telefono, '123');
  assert.equal((await put(putCliente, 'cli-1', JSON.stringify({ email: 'x' }))).status, 400);
  assert.equal((await put(putCliente, 'cli-999', JSON.stringify({}))).status, 404);

  const m = await put(putMascota, 'mas-1', JSON.stringify({ peso: 29 }));
  assert.equal(m.status, 200);
  assert.equal((await m.json()).peso, 29);
  assert.equal((await put(putMascota, 'mas-1', JSON.stringify({ especie: 'Gato' }))).status, 400);
  assert.equal((await put(putMascota, 'mas-1', 'no es json')).status, 400);
  assert.equal((await put(putMascota, 'mas-999', JSON.stringify({}))).status, 404);

  const v = await put(putVeterinario, 'vet-1', JSON.stringify({ disponible: false }));
  assert.equal(v.status, 200);
  assert.equal((await v.json()).disponible, false);
  assert.equal((await put(putVeterinario, 'vet-1', JSON.stringify({ disponible: 'no' }))).status, 400);
  assert.equal((await put(putVeterinario, 'vet-999', JSON.stringify({}))).status, 404);
});

test('POST /historial/[mascotaId]/consultas y /vacunas responden 201, 400, 404 y 409', async () => {
  const post = (POST, id, cuerpo) => POST(json('POST', cuerpo), { params: Promise.resolve({ mascotaId: id }) });
  const consulta = { citaId: 'cit-5', fecha: '2027-01-05', diagnostico: 'Sano', peso: 3, temperatura: 38, receta: ['Reposo'] };
  const ok = await post(postConsulta, 'mas-5', JSON.stringify(consulta));
  assert.equal(ok.status, 201);
  assert.match((await ok.json()).id, /^con-\d+$/);
  assert.equal((await post(postConsulta, 'mas-5', JSON.stringify(consulta))).status, 409);
  assert.equal((await post(postConsulta, 'mas-5', JSON.stringify({ ...consulta, diagnostico: '' }))).status, 400);
  assert.equal((await post(postConsulta, 'mas-5', 'no es json')).status, 400);
  assert.equal((await post(postConsulta, 'mas-999', JSON.stringify(consulta))).status, 404);
  const hist = await getHistorial(new Request(url), { params: Promise.resolve({ mascotaId: 'mas-5' }) });
  assert.equal((await hist.json()).consultas.length, 1);

  const vacuna = { vacuna: 'Rabia', fechaAplicacion: '2027-01-05', proximaDosis: '2028-01-05', veterinarioId: 'vet-1' };
  assert.equal((await post(postVacuna, 'mas-6', JSON.stringify(vacuna))).status, 201);
  assert.equal((await post(postVacuna, 'mas-6', JSON.stringify({ ...vacuna, vacuna: '' }))).status, 400);
  assert.equal((await post(postVacuna, 'mas-6', JSON.stringify({ ...vacuna, veterinarioId: 'vet-999' }))).status, 404);
  assert.equal((await post(postVacuna, 'mas-999', JSON.stringify(vacuna))).status, 404);
});
