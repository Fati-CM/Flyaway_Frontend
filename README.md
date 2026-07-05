# Fly Away Frontend

Frontend web en React + TypeScript para la API de reserva de vuelos Fly Away.

## Requisitos

- Node.js
- Backend Fly Away corriendo en `http://localhost:8080`

## Instalacion

```bash
npm install
```

## Ejecutar

```bash
npm run dev
```

La app abre por defecto en `http://localhost:5173`.

## Probar build de produccion

```bash
npm run build
npm run preview
```

El preview abre por defecto en `http://localhost:4173`.

## Backend en otro puerto

En desarrollo, Vite usa un proxy para evitar problemas de CORS. El frontend llama a `/api` y Vite lo reenvia al backend en `http://localhost:8080`.

El archivo `.env` debe tener:

```bash
VITE_API_URL=/api
```

Si tu backend corre en otro puerto, cambia el `target` del proxy en `vite.config.ts`.

## Funcionalidades

- Registro de usuario
- Login con JWT guardado en `localStorage`
- Busqueda de vuelos por numero, aerolinea y rango de fechas
- Reserva de vuelos protegida por token
- Detalle de reserva
- Mis reservas usando IDs guardados en `localStorage`
- Logout y rutas protegidas

## UI

La interfaz usa TailwindCSS con componentes de daisyUI:

- `navbar`
- `card`
- `btn`
- `input`
- `alert`
- `table`
- `badge`

Referencia: https://daisyui.com/

## Credenciales de prueba

Usuario de prueba incluido por el backend:

```txt
ana.garcia@utec.edu.pe
Password1
```
