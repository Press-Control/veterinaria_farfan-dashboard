# 10 · API

La API está hecha con **rutas de Next.js (route handlers)** en `veterinaria_farfan-dashboard/src/app/api/`, no con Express. Cada `route.js` exporta funciones llamadas como el método HTTP (`GET`, `POST`, `PUT`, `PATCH`) y delega en `AgendaService` o `ClinicaService` (ver [metodos.md](metodos.md)).

Nota: las páginas del panel **leen** con los mismos servicios, directamente desde `src/lib/api.ts`. Los formularios y botones de **escritura** (alta y edición de dueños, mascotas, veterinarios y citas; acciones de citas; consultas y vacunas del historial) llaman a estas rutas con `fetch` desde `src/lib/api-cliente.ts` y luego recargan la página con `router.refresh()`.

## Rutas

| Método | Ruta | Cuerpo de entrada | Respuesta | Errores posibles |
|---|---|---|---|---|
| GET | `/api/clientes` | — | 200: arreglo de clientes, cada uno con `mascotas` (objetos) además de `mascotaIds` | 500 |
| GET | `/api/mascotas` | — | 200: arreglo de mascotas (con `especie`) | 400 (dato guardado inválido), 500 |
| GET | `/api/veterinarios` | — | 200: arreglo de veterinarios | 400 (dato guardado inválido), 500 |
| GET | `/api/citas` | — | 200: arreglo de citas | 400 (dato guardado inválido), 500 |
| POST | `/api/citas` | JSON: `fechaHora`, `duracionMin`, `mascotaId`, `veterinarioId`, `servicio`, `motivo`, `estado` (opcional) | 201: la cita creada, con `id` (`cit-<n>`) y `fechaCreacion` generados | 400, 409, 500 |
| POST | `/api/clientes` | JSON: `nombre`, `apellidos`, `telefono`, `email`, `direccion` | 201: el cliente creado, con `id` (`cli-<n>`), `fechaCreacion` y `mascotaIds` vacío | 400, 500 |
| POST | `/api/mascotas` | JSON: `nombre`, `especie` (`Perro`, `Gato` o `Exotico`), `raza`, `sexo`, `fechaNacimiento`, `peso`, `duenoId` | 201: la mascota creada, con `id` (`mas-<n>`); el id se agrega a `mascotaIds` del dueño | 400, 404 (dueño inexistente), 500 |
| PATCH | `/api/citas/[id]` | JSON: `accion` (`confirmar`, `cancelar` o `completar`) | 200: la cita actualizada | 400 (acción desconocida o transición inválida), 404, 500 |
| PUT | `/api/citas/[id]` | JSON (todos opcionales, se mezclan con la cita actual): `fechaHora`, `duracionMin`, `veterinarioId`, `servicio`, `motivo` | 200: la cita editada | 400, 404, 409, 500 |
| PUT | `/api/clientes/[id]` | JSON (opcionales): `nombre`, `apellidos`, `telefono`, `email`, `direccion` | 200: el cliente editado (`mascotaIds` no cambia) | 400, 404, 500 |
| PUT | `/api/mascotas/[id]` | JSON (opcionales): `nombre`, `raza`, `peso`, `fechaNacimiento`, `sexo` | 200: la mascota editada (`especie` y `duenoId` no cambian) | 400, 404, 500 |
| PUT | `/api/veterinarios/[id]` | JSON (opcionales): `especialidad`, `horario`, `disponible` (booleano) | 200: el veterinario editado | 400, 404, 500 |
| GET | `/api/historial/[mascotaId]` | — | 200: expediente de la mascota (vacío si no tiene registros) | 404, 500 |
| POST | `/api/historial/[mascotaId]/consultas` | JSON: `citaId`, `fecha`, `diagnostico`, `peso`, `temperatura`, `receta` (opcional: arreglo de indicaciones) | 201: la consulta creada, con `id` (`con-<n>`); crea el expediente si la mascota no tenía | 400, 404, 409, 500 |
| POST | `/api/historial/[mascotaId]/vacunas` | JSON: `vacuna`, `fechaAplicacion`, `proximaDosis`, `veterinarioId` | 201: el registro creado, con `id` (`vac-<n>`); crea el expediente si la mascota no tenía | 400, 404, 500 |

El `id` y `fechaCreacion` que se envíen en los POST se ignoran: el servicio los reemplaza. En `POST /api/clientes`, `mascotaIds` también se ignora (un cliente nuevo no tiene mascotas).

Transiciones de `PATCH /api/citas/[id]`: `Pendiente` → `Confirmada` o `Cancelada`; `Confirmada` → `Completada` o `Cancelada`. `Completada` y `Cancelada` son finales.

Reglas de los `PUT`: el cuerpo se mezcla con el registro actual y el resultado se valida con la clase del dominio (`Cita`, `Cliente`, `crearMascota`, `Veterinario`), así que valen las mismas validaciones que en el alta. Un campo que no se puede editar (por ejemplo `estado`, `mascotaId`, `especie`, `duenoId`, `cedula`, `mascotaIds`) se rechaza con 400 si trae un valor distinto al actual; si trae el mismo valor se ignora, de modo que se puede reenviar el objeto completo. `PUT /api/citas/[id]` solo edita citas `Pendiente` o `Confirmada`, y revisa empalmes contra las demás citas del veterinario sin contar la propia; el estado se cambia con `PATCH`.

Reglas del historial: la consulta va ligada a una `citaId` que debe existir, ser de esa mascota, no estar `Cancelada` y no tener ya una consulta (409); el veterinario es el de la cita. `Consulta` no guarda notas ni veterinario propio, por eso no hay campos para eso. En las vacunas, `proximaDosis` no puede ser anterior a `fechaAplicacion` y `veterinarioId` debe existir. El expediente nuevo se guarda con id `exp-<n>` (máximo + 1) al primer registro.

## Códigos de error

Todos los errores responden JSON `{ "error": "mensaje" }` (`responderError.js`).

| Código | Cuándo | Clase |
|---|---|---|
| 400 | Cuerpo que no es JSON válido (`El cuerpo debe ser JSON válido`); campo faltante o inválido (por ejemplo `servicio debe ser uno de: ...`); `accion` desconocida; transición de cita no permitida (`No se puede pasar de Completada a Cancelada`); campo no editable con otro valor (`estado no se puede editar`); editar una cita `Completada` o `Cancelada`; cita que no es de la mascota o está `Cancelada` al registrar consulta | `ValidacionError` |
| 404 | `mascotaId` inexistente en `/api/historial/[mascotaId]`; `duenoId` inexistente en `POST /api/mascotas`; registro inexistente en `PATCH` o `PUT` de `/api/citas`, `/api/clientes`, `/api/mascotas` y `/api/veterinarios`; `mascotaId`, `veterinarioId` o `citaId` inexistentes en citas, consultas y vacunas | `NoEncontradoError` |
| 409 | El veterinario ya tiene una cita que se empalma (`El veterinario ya tiene una cita en ese horario`), también al editar; la cita ya tiene una consulta registrada | `ConflictoError` |
| 500 | Cualquier otro error (`Error interno del servidor`) | cualquier error que no sea `VetError` |

`POST` y `PUT` de citas revisan que `mascotaId` y `veterinarioId` existan (404). `POST /api/mascotas` revisa que `duenoId` exista.
