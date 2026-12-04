# 11 · Flujos de usuario

Un diagrama por pantalla del panel (`src/app/(panel)/` en el repo dashboard). Los archivos editables están en [`diagramas/flujos/`](diagramas/flujos/) (`.excalidraw`).

| Flujo | Página | Qué muestra |
|---|---|---|
| Dashboard | `/` | Indicadores del día, gráfica de citas por día y agenda de hoy. |
| Citas | `/citas` | Citas ordenadas por fecha, con mascota, veterinario, servicio y estado. |
| Dueños | `/duenos` | Lista de dueños con teléfono, correo, dirección y sus mascotas. |
| Mascotas | `/mascotas` | Lista de mascotas con especie, edad, peso y dueño. |
| Veterinarios | `/veterinarios` | Tarjeta por veterinario con especialidad, horario, disponibilidad y citas asignadas. |
| Historial clínico | `/historial` | Expediente por mascota: alergias, consultas y vacunas, con marca de vencida. |

## Dashboard
![Flujo del dashboard](diagramas/flujos/flujo-dashboard.png)

## Citas
![Flujo de citas](diagramas/flujos/flujo-citas.png)

## Dueños
![Flujo de dueños](diagramas/flujos/flujo-duenos.png)

## Mascotas
![Flujo de mascotas](diagramas/flujos/flujo-mascotas.png)

## Veterinarios
![Flujo de veterinarios](diagramas/flujos/flujo-veterinarios.png)

## Historial clínico
![Flujo del historial clínico](diagramas/flujos/flujo-historial.png)

Comparación con las páginas: los seis diagramas coinciden con lo que muestra cada página. Los botones de registrar o agendar (Citas, Dueños, Mascotas) están deshabilitados, así que ningún flujo incluye crear datos desde la interfaz.
