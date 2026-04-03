# Angelcutt - Panel Administrativo y Médico

Este es el repositorio del proyecto **Angelcutt**, que contiene el panel médico y administrativo.

## Tecnologías Principales (Frontend)
- React
- Vite
- Tailwind CSS
- shadcn/ui (Componentes de UI)
- Supabase (Backend as a Service)
- React Router (Navegación)
- React Query (Gestión de estado del servidor)

## Estructura del Proyecto
- `/frontend`: Contiene todo el código de la aplicación de usuario (interfaz).
- `/frontend/src`: Código fuente (componentes, páginas, hooks, etc.).
- `/frontend/supabase`: Configuraciones e integraciones relacionadas con Supabase.
- `/promt` y `/promt para terminal el frontend`: Archivos de notas de planificación.

## Requisitos Previos (Frontend)
Asegúrate de tener instalado [Node.js](https://nodejs.org/) (y npm, yarn o bun).

## Cómo ejecutar el proyecto (Modo Desarrollo)
1. Navega a la carpeta frontend:
```bash
cd frontend
```
2. Instala las dependencias:
```bash
npm install
# o con bun
bun install
```
3. Ejecuta el servidor de desarrollo en local:
```bash
npm run dev
# o con bun
bun dev
```

## Construcción para Producción
Para crear la versión optimizada de la aplicación de producción:
```bash
cd frontend
npm run build
```
La carpeta generada será `dist`.
