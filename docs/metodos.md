# 08 · Métodos por clase

Código en `veterinaria_farfan-dashboard/src/server/`. Tipos: **getter**, **público**, **privado** (`#`), **static**, **abstracto** (se redefine en la subclase). Todos los atributos son privados (`#`); los constructores validan con `validar.js`.

## validar.js (`models/`)

Funciones sueltas, no es clase. Todas lanzan `ValidacionError`.

| Clase | Método | Tipo | Qué hace |
|---|---|---|---|
| validar | `textoNoVacio(valor, campo)` | función | Exige texto con contenido; devuelve el texto sin espacios en los extremos. |
| validar | `numeroPositivo(valor, campo)` | función | Exige un número finito mayor a 0. |
| validar | `opcionDeLista(valor, opciones, campo)` | función | Exige que el valor esté en la lista. |
| validar | `fechaValida(valor, campo)` | función | Exige una cadena que `Date` pueda interpretar. |

## Modelos

| Clase | Método o getter | Tipo | Qué hace |
|---|---|---|---|
| Entidad | `constructor({ id, fechaCreacion })` | público | Valida `id` y `fechaCreacion` (por defecto, ahora). |
| Entidad | `id` | getter | Identificador. |
| Entidad | `fechaCreacion` | getter | Fecha de creación en ISO. |
| Entidad | `toJSON()` | público | Devuelve `{ id, fechaCreacion }`. |
| Persona | `constructor(datos)` | público | Valida `nombre` y `apellidos`; lanza error si se instancia directo (abstracta). |
| Persona | `nombre`, `apellidos` | getter | Datos de la persona. |
| Persona | `nombreCompleto` | getter | Nombre y apellidos unidos. |
| Persona | `validarEmail(email)` | static | Valida formato de correo; lo usan las subclases que guardan email. |
| Persona | `toJSON()` | público | Agrega nombre y apellidos al JSON de `Entidad`. |
| Empleado | `constructor(datos)` | público | Valida `horario`; abstracta. |
| Empleado | `horario` | getter | Horario de trabajo. |
| Empleado | `toJSON()` | público | Agrega `horario`. |
| Veterinario | `constructor(datos)` | público | Valida `cedula`, `especialidad` y `disponible` (por defecto `true`). |
| Veterinario | `desdeJSON(obj)` | static | Crea un Veterinario desde un objeto del JSON. |
| Veterinario | `cedula`, `especialidad`, `disponible` | getter | Datos del veterinario. |
| Veterinario | `cambiarDisponibilidad(disponible)` | público | Cambia `disponible`; solo acepta booleano. |
| Veterinario | `toJSON()` | público | Agrega cédula, especialidad y disponibilidad. |
| Mascota | `constructor(datos)` | público | Valida nombre, raza, sexo (`Macho`/`Hembra`), fecha de nacimiento, peso y `duenoId`; abstracta. |
| Mascota | `nombre`, `raza`, `sexo`, `fechaNacimiento`, `peso`, `duenoId` | getter | Datos de la mascota. |
| Mascota | `edad` | getter | Edad en años cumplidos. |
| Mascota | `actualizarPeso(peso)` | público | Cambia el peso; debe ser mayor a 0. |
| Mascota | `vacunasRequeridas()` | abstracto | Lanza error si la subclase no lo redefine. |
| Mascota | `toJSON()` | público | Agrega los campos de la mascota y `especie` (del getter de la subclase). |
| Perro | `especie` | getter | Devuelve `'Perro'`. |
| Perro | `vacunasRequeridas()` | público (redefine) | Rabia, Parvovirus, Moquillo. |
| Gato | `especie` | getter | Devuelve `'Gato'`. |
| Gato | `vacunasRequeridas()` | público (redefine) | Rabia, Triple felina. |
| Exotico | `especie` | getter | Devuelve `'Exotico'`. |
| Exotico | `vacunasRequeridas()` | público (redefine) | Devuelve lista vacía. |
| crearMascota | `crearMascota(obj)` | función (fábrica) | Elige Perro, Gato o Exotico según `obj.especie`; si no coincide, `ValidacionError`. |
| Cita | `constructor(datos)` | público | Valida fecha, duración, ids, servicio, motivo y estado (por defecto `Pendiente`). |
| Cita | `desdeJSON(obj)` | static | Crea una Cita desde un objeto del JSON. |
| Cita | `fechaHora`, `duracionMin`, `mascotaId`, `veterinarioId`, `servicio`, `motivo`, `estado` | getter | Datos de la cita. |
| Cita | `confirmar()` | público | Pasa a `Confirmada`. |
| Cita | `cancelar()` | público | Pasa a `Cancelada`. |
| Cita | `completar()` | público | Pasa a `Completada`. |
| Cita | `seEmpalmaCon(otra)` | público | `true` si es el mismo veterinario y los horarios se traslapan; las canceladas no cuentan. |
| Cita | `#cambiarEstado(nuevo)` | privado | Revisa la tabla de transiciones; si no es válida, `ValidacionError`. |
| Cita | `toJSON()` | público | Agrega todos los campos de la cita. |
| Cliente | `constructor(datos)` | público | Valida teléfono, email y dirección; copia `mascotaIds`. |
| Cliente | `desdeJSON(obj)` | static | Crea un Cliente desde un objeto del JSON. |
| Cliente | `telefono`, `email`, `direccion` | getter | Datos de contacto. |
| Cliente | `mascotaIds` | getter | Copia del arreglo de ids de mascotas. |
| Cliente | `agregarMascota(mascotaId)` | público | Agrega un id; error si ya estaba. |
| Cliente | `quitarMascota(mascotaId)` | público | Quita un id; error si no estaba. |
| Cliente | `toJSON()` | público | Agrega contacto y `mascotaIds`. |
| Expediente | `constructor(datos)` | público | Valida `mascotaId`; crea `Consulta` y `RegistroVacuna` desde sus datos. |
| Expediente | `desdeJSON(obj)` | static | Crea un Expediente desde un objeto del JSON. |
| Expediente | `mascotaId` | getter | Mascota a la que pertenece. |
| Expediente | `alergias`, `consultas`, `vacunas` | getter | Copias de los arreglos. |
| Expediente | `agregarConsulta(consulta)` | público | Agrega una consulta al historial. |
| Expediente | `aplicarVacuna(registro)` | público | Agrega un registro de vacuna. |
| Expediente | `toJSON()` | público | Incluye consultas y vacunas ya convertidas a JSON. |
| RegistroVacuna | `constructor(datos)` | público | Valida vacuna, fechas y `veterinarioId`; `proximaDosis` no puede ser anterior a `fechaAplicacion`. |
| RegistroVacuna | `desdeJSON(obj)` | static | Crea un registro desde un objeto del JSON. |
| RegistroVacuna | `vacuna`, `fechaAplicacion`, `proximaDosis`, `veterinarioId` | getter | Datos de la vacuna. |
| RegistroVacuna | `estaVencida(hoy)` | público | `true` si `proximaDosis` ya pasó (`hoy` por defecto es ahora). |
| RegistroVacuna | `toJSON()` | público | Agrega los campos de la vacuna. |
| Consulta | `constructor(datos)` | público | Valida citaId, fecha, diagnóstico, peso y temperatura; copia la receta. |
| Consulta | `desdeJSON(obj)` | static | Crea una Consulta desde un objeto del JSON. |
| Consulta | `citaId`, `fecha`, `diagnostico`, `peso`, `temperatura` | getter | Datos de la consulta. |
| Consulta | `receta` | getter | Copia de las indicaciones. |
| Consulta | `recetar(indicacion)` | público | Agrega una indicación; no puede estar vacía. |
| Consulta | `toJSON()` | público | Agrega los campos de la consulta. |

## mezclar.js (`models/`)

| Archivo | Función | Tipo | Qué hace |
|---|---|---|---|
| mezclar | `mezclar(actual, cambios, editables)` | función | Arma el objeto de una edición: copia `actual` y aplica los campos de `cambios` que estén en `editables`. Un campo no editable con valor distinto al actual lanza `ValidacionError` (`<campo> no se puede editar`); con el mismo valor se ignora. Si `cambios` no es un objeto, `ValidacionError`. El resultado se pasa por la clase del dominio para validarlo. |

## Repositorio

| Clase | Método | Tipo | Qué hace |
|---|---|---|---|
| Repositorio | `constructor(archivo)` | público | Guarda la ruta del JSON. |
| Repositorio | `listar()` | público | Lee el archivo y devuelve el arreglo. |
| Repositorio | `buscarPorId(id)` | público | Devuelve el registro o lanza `NoEncontradoError`. |
| Repositorio | `agregar(item)` | público | Agrega al final y guarda. |
| Repositorio | `guardar(item)` | público | Reemplaza el registro con el mismo `id`; `NoEncontradoError` si no existe. |
| Repositorio | `#escribir(lista)` | privado | Escribe en un `.tmp` y lo renombra para no dejar el JSON roto. |

## Servicios

| Clase | Método | Tipo | Qué hace |
|---|---|---|---|
| AgendaService | `constructor(carpetaDatos)` | público | Abre `citas.json`, `mascotas.json` y `veterinarios.json` con un Repositorio. |
| AgendaService | `listarCitas()` | público | Devuelve las citas validadas con `Cita`. |
| AgendaService | `crearCita(datos)` | público | Valida con `Cita`, exige que la mascota y el veterinario existan (`NoEncontradoError`), rechaza empalmes (`ConflictoError`) y guarda con id nuevo. |
| AgendaService | `actualizarCita(id, cambios)` | público | Edita `fechaHora`, `duracionMin`, `veterinarioId`, `servicio` y `motivo`: mezcla con `mezclar`, valida con `Cita`, rechaza citas `Completada` o `Cancelada` (`ValidacionError`), revisa existencia del veterinario y empalmes contra las demás citas (sin la propia) y guarda con `Repositorio.guardar`. |
| AgendaService | `cambiarEstado(id, accion)` | público | `accion` es `confirmar`, `cancelar` o `completar` (si no, `ValidacionError`). Busca la cita (`NoEncontradoError`), llama al método de `Cita` (que valida la transición), guarda con `Repositorio.guardar` y devuelve la cita actualizada. |
| AgendaService | `#verificarReferencias(cita)` | privado | `buscarPorId` de la mascota y del veterinario de la cita. |
| AgendaService | `#verificarEmpalme(cita, otras)` | privado | `ConflictoError` si `seEmpalmaCon` alguna de `otras`. |
| AgendaService | `#generarId(citas)` | privado | Devuelve `cit-<número más alto + 1>`. |
| ClinicaService | `constructor(carpetaDatos)` | público | Abre clientes, mascotas, veterinarios, citas y `consultas.json`. |
| ClinicaService | `listarClientes()` | público | Clientes con el arreglo `mascotas` (objetos) además de `mascotaIds`. |
| ClinicaService | `crearCliente(datos)` | público | Valida con `Cliente`, ignora `id`, `fechaCreacion` y `mascotaIds` recibidos, guarda con id `cli-<n+1>` y `mascotaIds` vacío. |
| ClinicaService | `crearMascota(datos)` | público | Valida con `crearMascota` (especie y campos), busca al dueño con `buscarPorId` (`NoEncontradoError` si no existe), guarda la mascota con id `mas-<n+1>` y agrega su id a `mascotaIds` del dueño (`agregarMascota`). Escribe `mascotas.json` y luego `clientes.json`; no es una transacción. |
| ClinicaService | `actualizarCliente(id, cambios)` | público | Edita `nombre`, `apellidos`, `telefono`, `email` y `direccion`: mezcla, valida con `Cliente` y guarda con `Repositorio.guardar`. `mascotaIds` no cambia. |
| ClinicaService | `actualizarMascota(id, cambios)` | público | Edita `nombre`, `raza`, `peso`, `fechaNacimiento` y `sexo`: mezcla, valida con `crearMascota` y guarda. `especie` y `duenoId` no cambian. |
| ClinicaService | `actualizarVeterinario(id, cambios)` | público | Edita `especialidad`, `horario` y `disponible`: mezcla, valida con `Veterinario` y guarda. |
| ClinicaService | `listarMascotas()` | público | Mascotas creadas con `crearMascota`. |
| ClinicaService | `listarVeterinarios()` | público | Veterinarios validados con `Veterinario`. |
| ClinicaService | `expedienteDe(mascotaId)` | público | Expediente de la mascota; si no tiene registros, uno vacío (`exp-<mascotaId>`). `NoEncontradoError` si la mascota no existe. |
| ClinicaService | `registrarConsulta(mascotaId, datos)` | público | Crea una `Consulta` (id `con-<n+1>`, `receta` como arreglo de indicaciones que pasan por `recetar`), exige una `citaId` existente (`NoEncontradoError`), de esa mascota y no `Cancelada` (`ValidacionError`) y sin consulta previa (`ConflictoError`). La agrega con `Expediente.agregarConsulta` y guarda el expediente. |
| ClinicaService | `registrarVacuna(mascotaId, datos)` | público | Crea un `RegistroVacuna` (id `vac-<n+1>`), exige que el veterinario exista, lo agrega con `Expediente.aplicarVacuna` y guarda el expediente. |
| ClinicaService | `#expedienteParaEscribir(mascotaId)` | privado | Expediente guardado de la mascota (`NoEncontradoError` si la mascota no existe) o uno nuevo con id `exp-<n+1>`. |
| ClinicaService | `#guardarExpediente(expediente)` | privado | `Repositorio.guardar` si ya estaba en `consultas.json`; si no, `agregar`. |
| ClinicaService | `#objeto(datos)` | privado | Exige que el cuerpo sea un objeto (`ValidacionError`). |
| ClinicaService | `#generarId(prefijo, registros)` | privado | Devuelve `<prefijo>-<número más alto + 1>`. |

## Errores (`errors/`)

| Clase | Método o getter | Tipo | Qué hace |
|---|---|---|---|
| VetError | `constructor(mensaje, statusCode = 500)` | público | Extiende `Error`; guarda el código HTTP. |
| VetError | `statusCode` | getter | Código HTTP que se responde. |
| ValidacionError | `constructor(mensaje)` | público | `VetError` con código 400. |
| NoEncontradoError | `constructor(mensaje)` | público | `VetError` con código 404. |
| ConflictoError | `constructor(mensaje)` | público | `VetError` con código 409. |

## Utilidades del servidor

| Archivo | Función | Tipo | Qué hace |
|---|---|---|---|
| servicios.js | `crearAgenda()` | función | Crea un `AgendaService` en cada petición. |
| servicios.js | `crearClinica()` | función | Crea un `ClinicaService` en cada petición. |
| servicios.js | `carpetaDatos()` | función (no exportada) | Usa `DATA_DIR` o `data/` en la raíz del proyecto. |
| responderError.js | `responderError(error)` | función | Convierte un error en `Response` JSON `{ error }`: `VetError` usa su código; lo demás, 500. |
| leerJSON.js | `leerJSON(request)` | función | Lee el cuerpo como JSON; si no lo es, lanza `ValidacionError` (400). Lo usan las rutas POST, PUT y PATCH. |
| datosSemilla.js | `copiarSemilla(origen, destino)` | función | Copia los `.json` que falten, sin sobrescribir. |
| datosSemilla.js | `prepararDatos()` | función | Con `DATA_DIR`, siembra esa carpeta desde `data/` una vez por proceso. |
