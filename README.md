# CAN Chat

Realtime messaging app with a responsive React + Vite client and an Express, MongoDB, and Socket.IO backend. Both services now live in this repository so UI, API, and realtime communication changes can be developed together.

## Repository layout

- `frontend/` — React app, Vite config, Capacitor Android project, and its own npm lockfile.
- `backend/` — Express API, Socket.IO server, MongoDB models, and its own npm lockfile.
- `.github/` — repository-level automation and dependency update configuration.

Each service keeps its own dependencies and lockfile. Deploy the service directory that belongs to the hosting target; no branch switching is needed to work across the stack.

## Development

Install service dependencies once:

```sh
npm run install:all
```

Or install one service:

```sh
npm run install:frontend
npm run install:backend
```

Run each service in its own terminal:

```sh
npm run dev:backend
npm run dev:frontend
```

The frontend uses `http://localhost:5000` for the backend in development. For a production frontend build, set `VITE_BACKEND_URL` to the backend origin without `/api` in `frontend/.env` or the hosting environment.

## Communication configuration

- Set backend `FRONTEND_URL` to the browser app origin. Multiple allowed origins can be comma-separated.
- Set backend `NODE_ENV=production` in production so the JWT cookie uses secure cross-site settings.
- HTTP and Socket.IO share the same frontend backend URL. Both send credentials; the backend allows credentials for configured origins.
- Message, contact, and group list endpoints support `page` and `limit`. Message page 1 is the newest page.

The frontend is a Vite SPA, not an SSR app. Configure its static host to serve `frontend/index.html` for app routes such as `/login`, `/profile`, and `/settings`.

## Build and deployment

Build the frontend with `npm run build:frontend`. Start the backend with `npm run start:backend`, or run `npm --prefix backend start` from the repository root. Configure frontend and backend hosting to use `frontend/` and `backend/` as their respective service roots.
