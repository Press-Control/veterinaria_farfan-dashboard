import { test } from 'node:test';
import assert from 'node:assert/strict';
import { copiarDatos } from './copiarDatos.js';
import { GET as getClientes } from '../src/app/api/clientes/route.js';
import { GET as getMascotas } from '../src/app/api/mascotas/route.js';
import { GET as getVeterinarios } from '../src/app/api/veterinarios/route.js';
import { GET as getCitas, POST as postCita } from '../src/app/api/citas/route.js';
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
