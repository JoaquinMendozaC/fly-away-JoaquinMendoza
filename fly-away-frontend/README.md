# Fly Away Frontend

SPA en React 18 + TypeScript para consumir el backend de reservas de vuelos Fly Away.

## Requisitos

- Node.js 20+
- Backend Spring corriendo en `http://localhost:8080`

## Ejecutar

```bash
npm install
npm run dev
```

La app queda disponible en `http://localhost:5173`.

Para usar otra URL de backend:

```bash
VITE_API_BASE_URL=http://localhost:8080 npm run dev
```

## Funcionalidades

- Registro con validacion local y errores del backend.
- Login con JWT guardado en `localStorage` bajo la clave `token`.
- Perfil del usuario autenticado con `GET /users/current`.
- Busqueda de vuelos por numero, aerolinea y rango de fechas.
- Reserva de vuelos autenticada, con detalle de reserva.
- Vista protegida de reservas guardadas en `localStorage`.
- Logout y navegacion protegida.

Usuarios semilla del backend: `ana.garcia@utec.edu.pe`, `carlos.lopez@utec.edu.pe`, etc. Todos usan password `Password1`.
