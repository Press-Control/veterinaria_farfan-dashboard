# Veterinaria Farfán

Sistema de gestión para una clínica veterinaria.

## Descripción

Aplicación para administrar dueños, mascotas, veterinarios, citas e historial clínico. Es un MVP para un proyecto de POO: el front está hecho con Next.js y el backend son clases JavaScript que leen y escriben archivos JSON.

El front se creó aprovechando la estructura del template [shadcn dashboard](https://github.com/shadcndashboard/shadcndashboard) y usando los compoentes de shadcn.

## Tecnologías

- Next.js 16
- React 19
- TypeScript
- Tailwind CSS 4
- shadcn/ui
- Recharts
- Node.js con clases ES
- JSON como almacenamiento

## Requisitos

- Node.js 20.9 o superior
- npm

## Instalación y ejecución

```bash
git clone <url-del-repositorio>
cd veterinaria_farfan-dashboard
npm install
npm run dev
```

La aplicación queda en http://localhost:3000 y la API en `/api/*`.

Para producción:

```bash
npm run build
npm start
```

Para correr las pruebas:

```bash
npm test
```

## Documentación

La documentación del proyecto esta contenida en `docs/`.

## Estructura

```
docs/           Documentación proyecto
src/app         Páginas y rutas de API
src/components  Componentes de interfaz
src/lib         Utilidades del front
src/server      Backend
  models        Clases del dominio
  repositories  Lectura y escritura de los JSON
  services      Lógica de negocio
  errors        Errores personalizados
data            JSON de ejemplo
test            Pruebas
```

## Datos

La carpeta `data/` contiene los JSON de ejemplo (clientes, mascotas, veterinarios, citas y consultas). Los repositorios los leen y escriben directamente. Con la variable opcional `DATA_DIR` se puede usar otra carpeta.

## Despliegue en Railway

- Usar una sola réplica, porque el almacenamiento son archivos locales.
- Montar un Volume en `/data` y definir `DATA_DIR=/data`.
- Los JSON de `data/` se copian al volumen solo si faltan, por lo que los cambios existentes no se sobrescriben.
- Build: `npm run build`
- Start: `npm start`
- Versión de Node: 20.9 o superior.
