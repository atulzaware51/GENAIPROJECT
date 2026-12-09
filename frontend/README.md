# Frontend

The React/Vite client for SkillGap AI. For the complete architecture, API flow, environment setup, security notes, and Azure deployment checklist, see the [project README](../README.md).

## Local development

From this directory, copy `.env.example` to `.env`, install dependencies, and start Vite:

```powershell
Copy-Item .env.example .env
npm ci
npm run dev
```

The Vite development server proxies `/api` requests to `http://localhost:3000`. To use another API origin, set `VITE_API_BASE_URL` in `.env`.

## Validation and production build

```powershell
npm run lint
npm run build
```

The production files are written to `dist/`. Configure the static host to serve `index.html` for client-side routes, and either route `/api/*` to the backend or configure `VITE_API_BASE_URL` before building.
