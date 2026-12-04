# 10 · API

La API está hecha con **rutas de Next.js (route handlers)** en `veterinaria_farfan-dashboard/src/app/api/`, no con Express. Cada `route.js` exporta funciones llamadas como el método HTTP (`GET`, `POST`) y delega en `AgendaService` o `ClinicaService` (ver [metodos.md](metodos.md)).

Nota: las páginas del panel no llaman a estas rutas con `fetch`; usan los mismos servicios directamente desde `src/lib/api.ts`. Las rutas quedan disponibles para otros clientes.

## Rutas

| Método | Ruta | Cuerpo de entrada | Respuesta | Errores posibles |
|---|---|---|---|---|
| GET | `/api/clientes` | — | 200: arreglo de clientes, cada uno con `mascotas` (objetos) además de `mascotaIds` | 500 |
| GET | `/api/mascotas` | — | 200: arreglo de mascotas (con `especie`) | 400 (dato guardado inválido), 500 |
| GET | `/api/veterinarios` | — | 200: arreglo de veterinarios | 400 (dato guardado inválido), 500 |
| GET | `/api/citas` | — | 200: arreglo de citas | 400 (dato guardado inválido), 500 |
| POST | `/api/citas` | JSON: `fechaHora`, `duracionMin`, `mascotaId`, `veterinarioId`, `servicio`, `motivo`, `estado` (opcional) | 201: la cita creada, con `id` (`cit-<n>`) y `fechaCreacion` generados | 400, 409, 500 |
| GET | `/api/historial/[mascotaId]` | — | 200: expediente de la mascota (vacío si no tiene registros) | 404, 500 |

El `id` y `fechaCreacion` que se envíen en el POST se ignoran: el servicio los reemplaza.

## Códigos de error

Todos los errores responden JSON `{ "error": "mensaje" }` (`responderError.js`).

| Código | Cuándo | Clase |
|---|---|---|
| 400 | Cuerpo que no es JSON válido (`El cuerpo debe ser JSON válido`); campo faltante o inválido (por ejemplo `servicio debe ser uno de: ...`) | `ValidacionError` |
| 404 | `mascotaId` inexistente en `/api/historial/[mascotaId]` | `NoEncontradoError` |
| 409 | El veterinario ya tiene una cita que se empalma (`El veterinario ya tiene una cita en ese horario`) | `ConflictoError` |
| 500 | Cualquier otro error (`Error interno del servidor`) | cualquier error que no sea `VetError` |

El POST no revisa que `mascotaId` o `veterinarioId` existan; solo que sean texto no vacío.
