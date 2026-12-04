# 10 · API

La API está hecha con **rutas de Next.js (route handlers)** en `veterinaria_farfan-dashboard/src/app/api/`, no con Express. Cada `route.js` exporta funciones llamadas como el método HTTP (`GET`, `POST`, `PATCH`) y delega en `AgendaService` o `ClinicaService` (ver [metodos.md](metodos.md)).

Nota: las páginas del panel **leen** con los mismos servicios, directamente desde `src/lib/api.ts`. Los formularios y botones de **escritura** (alta de dueños y mascotas, acciones de citas) llaman a estas rutas con `fetch` desde `src/lib/api-cliente.ts` y luego recargan la página con `router.refresh()`.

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
| GET | `/api/historial/[mascotaId]` | — | 200: expediente de la mascota (vacío si no tiene registros) | 404, 500 |

El `id` y `fechaCreacion` que se envíen en los POST se ignoran: el servicio los reemplaza. En `POST /api/clientes`, `mascotaIds` también se ignora (un cliente nuevo no tiene mascotas).

Transiciones de `PATCH /api/citas/[id]`: `Pendiente` → `Confirmada` o `Cancelada`; `Confirmada` → `Completada` o `Cancelada`. `Completada` y `Cancelada` son finales.

## Códigos de error

Todos los errores responden JSON `{ "error": "mensaje" }` (`responderError.js`).

| Código | Cuándo | Clase |
|---|---|---|
| 400 | Cuerpo que no es JSON válido (`El cuerpo debe ser JSON válido`); campo faltante o inválido (por ejemplo `servicio debe ser uno de: ...`); `accion` desconocida; transición de cita no permitida (`No se puede pasar de Completada a Cancelada`) | `ValidacionError` |
| 404 | `mascotaId` inexistente en `/api/historial/[mascotaId]`; `duenoId` inexistente en `POST /api/mascotas`; cita inexistente en `PATCH /api/citas/[id]` | `NoEncontradoError` |
| 409 | El veterinario ya tiene una cita que se empalma (`El veterinario ya tiene una cita en ese horario`) | `ConflictoError` |
| 500 | Cualquier otro error (`Error interno del servidor`) | cualquier error que no sea `VetError` |

`POST /api/citas` no revisa que `mascotaId` o `veterinarioId` existan; solo que sean texto no vacío. `POST /api/mascotas` sí revisa que `duenoId` exista.
