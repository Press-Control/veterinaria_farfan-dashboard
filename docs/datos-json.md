# 09 · Datos JSON

Archivos en `veterinaria_farfan-dashboard/data/`. Cada archivo es un arreglo de objetos.

- El `id` es la clave de cada registro: `<prefijo>-<número>` y no se repite dentro del archivo.
- Las relaciones guardan solo ids (`duenoId`, `mascotaIds`, `mascotaId`, `veterinarioId`), nunca el objeto completo.
- Para mostrar datos relacionados se busca el id en el otro archivo (por ejemplo, `ClinicaService.listarClientes()` arma el arreglo `mascotas`).
- Todos los registros llevan `id` y `fechaCreacion`; la clase de cada registro valida los campos obligatorios al leerlo.

Fechas: ISO (`2026-12-01T09:30:00`) o solo día (`2026-12-01`) donde se indica.

## clientes.json

Clase: `Cliente`. Id: `cli-<n>`.

| Campo | Tipo | Obligatorio | Notas |
|---|---|---|---|
| id | texto | sí | `cli-1` |
| fechaCreacion | fecha | no (por defecto, ahora) | |
| nombre | texto | sí | |
| apellidos | texto | sí | |
| telefono | texto | sí | |
| email | texto | sí | Formato `a@b.c` |
| direccion | texto | sí | |
| mascotaIds | arreglo de texto | no (por defecto `[]`) | Relación: ids de `mascotas.json` |

```json
{
  "id": "cli-2",
  "fechaCreacion": "2026-11-01T09:00:00",
  "nombre": "Jorge",
  "apellidos": "Ramírez Soto",
  "telefono": "777 234 5678",
  "email": "jorge.ramirez@example.com",
  "direccion": "Calle Hidalgo 45, Jiutepec",
  "mascotaIds": ["mas-3"]
}
```

## mascotas.json

Clases: `Perro`, `Gato`, `Exotico` (la fábrica `crearMascota` elige según `especie`). Id: `mas-<n>`.

| Campo | Tipo | Obligatorio | Notas |
|---|---|---|---|
| id | texto | sí | `mas-1` |
| fechaCreacion | fecha | no | |
| nombre | texto | sí | |
| especie | texto | sí | `Perro`, `Gato` o `Exotico` |
| raza | texto | sí | |
| sexo | texto | sí | `Macho` o `Hembra` |
| fechaNacimiento | fecha (día) | sí | |
| peso | número | sí | Mayor a 0, en kg |
| duenoId | texto | sí | Relación: `id` en `clientes.json` |

```json
{
  "id": "mas-3",
  "fechaCreacion": "2026-11-01T09:00:00",
  "nombre": "Rocky",
  "especie": "Perro",
  "raza": "Chihuahua",
  "sexo": "Macho",
  "fechaNacimiento": "2019-11-20",
  "peso": 2.8,
  "duenoId": "cli-2"
}
```

## veterinarios.json

Clase: `Veterinario`. Id: `vet-<n>`.

| Campo | Tipo | Obligatorio | Notas |
|---|---|---|---|
| id | texto | sí | `vet-1` |
| fechaCreacion | fecha | no | |
| nombre | texto | sí | |
| apellidos | texto | sí | |
| cedula | texto | sí | |
| especialidad | texto | sí | |
| horario | texto | sí | |
| disponible | booleano | no (por defecto `true`) | |

```json
{
  "id": "vet-2",
  "fechaCreacion": "2026-11-01T09:00:00",
  "nombre": "Ricardo",
  "apellidos": "Gómez Ávila",
  "cedula": "23456789",
  "especialidad": "Cirugía",
  "horario": "Lun–Sáb 10:00–18:00",
  "disponible": false
}
```

## citas.json

Clase: `Cita`. Id: `cit-<n>` (lo genera `AgendaService`: el número más alto + 1).

| Campo | Tipo | Obligatorio | Notas |
|---|---|---|---|
| id | texto | sí | `cit-1` |
| fechaCreacion | fecha | no | |
| fechaHora | fecha con hora | sí | |
| duracionMin | número | sí | Mayor a 0 |
| mascotaId | texto | sí | Relación: `id` en `mascotas.json` |
| veterinarioId | texto | sí | Relación: `id` en `veterinarios.json` |
| servicio | texto | sí | `ConsultaGeneral`, `Cirugia`, `Estetica` o `Vacunacion` |
| motivo | texto | sí | |
| estado | texto | no (por defecto `Pendiente`) | `Pendiente`, `Confirmada`, `Completada` o `Cancelada` |

```json
{
  "id": "cit-3",
  "fechaCreacion": "2026-11-01T09:00:00",
  "fechaHora": "2026-12-01T12:00:00",
  "duracionMin": 90,
  "mascotaId": "mas-3",
  "veterinarioId": "vet-2",
  "servicio": "Cirugia",
  "motivo": "Limpieza dental con anestesia",
  "estado": "Pendiente"
}
```

## consultas.json

Guarda un **expediente por mascota** (clase `Expediente`), con sus consultas y vacunas anidadas. Id: `exp-<n>`; dentro, `con-<n>` y `vac-<n>`. Una mascota sin registro recibe un expediente vacío al consultarlo (`exp-<mascotaId>`), sin escribirlo al archivo.

**Expediente**

| Campo | Tipo | Obligatorio | Notas |
|---|---|---|---|
| id | texto | sí | `exp-1` |
| fechaCreacion | fecha | no | |
| mascotaId | texto | sí | Relación: `id` en `mascotas.json` |
| alergias | arreglo de texto | no (`[]`) | |
| consultas | arreglo de Consulta | no (`[]`) | |
| vacunas | arreglo de RegistroVacuna | no (`[]`) | |

**Consulta** (`con-<n>`)

| Campo | Tipo | Obligatorio | Notas |
|---|---|---|---|
| id | texto | sí | |
| fechaCreacion | fecha | no | |
| citaId | texto | sí | Relación: `id` en `citas.json` (`cit-0` en la semilla es una cita anterior que no está en el archivo) |
| fecha | fecha (día) | sí | |
| diagnostico | texto | sí | |
| peso | número | sí | Mayor a 0 |
| temperatura | número | sí | Mayor a 0 |
| receta | arreglo de texto | no (`[]`) | |

**RegistroVacuna** (`vac-<n>`)

| Campo | Tipo | Obligatorio | Notas |
|---|---|---|---|
| id | texto | sí | |
| fechaCreacion | fecha | no | |
| vacuna | texto | sí | |
| fechaAplicacion | fecha (día) | sí | |
| proximaDosis | fecha (día) | sí | Si ya pasó, la vacuna está vencida |
| veterinarioId | texto | sí | Relación: `id` en `veterinarios.json` |

```json
{
  "id": "exp-1",
  "fechaCreacion": "2026-11-01T09:00:00",
  "mascotaId": "mas-1",
  "alergias": ["Penicilina"],
  "consultas": [
    {
      "id": "con-1",
      "fechaCreacion": "2026-11-01T09:00:00",
      "citaId": "cit-1",
      "fecha": "2026-12-01",
      "diagnostico": "Sano; se aplica refuerzo",
      "peso": 28.5,
      "temperatura": 38.6,
      "receta": []
    }
  ],
  "vacunas": [
    {
      "id": "vac-1",
      "fechaCreacion": "2026-11-01T09:00:00",
      "vacuna": "Rabia",
      "fechaAplicacion": "2026-12-01",
      "proximaDosis": "2027-12-01",
      "veterinarioId": "vet-1"
    }
  ]
}
```

(Ejemplo recortado: el registro real de `exp-1` tiene dos consultas y dos vacunas.)
