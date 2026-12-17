# SkillGap AI

SkillGap AI is a React application with an Express/MongoDB API. A signed-in user uploads a PDF resume and supplies a short self-description and a job description. The backend extracts resume text, asks Google Gemini for an interview preparation report, and stores the report under that user. The report screen presents a match score, technical and behavioral questions, skill gaps, and a preparation plan. A separate action can generate a tailored resume PDF.

## Project layout

- `frontend/` — React 19, React Router, Vite, and Sass.
- `backend/server.js` — validates runtime configuration, connects to MongoDB, starts the HTTP server, and handles graceful shutdown.
- `backend/src/app.js` — Express middleware, CORS/origin checks, rate limits, health checks, and error responses.
- `backend/src/controllers/` — authentication and interview request handlers.
- `backend/src/models/` — MongoDB user, report, and token-revocation schemas.
- `backend/src/services/ai.services.js` — Gemini report generation and sanitized PDF generation.

## Request and data flow

1. The frontend calls `GET /api/auth/get-me` on startup. A successful response restores the signed-in user from the HTTP-only JWT cookie.
2. Registration or login validates input, hashes new passwords with bcrypt, and sets the signed JWT cookie.
3. The dashboard sends `POST /api/interview/` as multipart form data with `resume` (PDF), `selfDescription`, and `jobDescription`.
4. The backend checks authentication, upload size/type/signature and text limits, extracts the PDF text, and requests a schema-validated report from Gemini.
5. The report is saved with the authenticated user's ID. Detail and list endpoints are scoped to that user; API responses omit the stored resume, self-description, and job description.
6. `POST /api/interview/resume/pdf/:interviewReportId` requests a tailored HTML resume from Gemini, sanitizes it, blocks browser network access, and returns a PDF.
7. `POST /api/auth/logout` revokes the current token by storing only its SHA-256 hash. MongoDB's TTL index removes expired revocations.

MongoDB stores extracted resume text and the submitted job/self-description to support later PDF generation. Treat this as personal data: restrict database access, configure backups and retention to meet your obligations, and do not use production data in development.

## Local development

Requirements: Node.js 22.12 or newer, npm, a MongoDB database, and a Google Gemini API key.

1. Copy `backend/.env.example` to `backend/.env`. Set a real MongoDB URI, a random `JWT_SECRET` of at least 32 bytes, and `GEMINI_API_KEY`. Keep `.env` files out of source control.
2. In one terminal:

   ```powershell
   cd backend
   npm ci
   npm run dev
   ```

3. In another terminal:

   ```powershell
   cd frontend
   Copy-Item .env.example .env
   npm ci
   npm run dev
   ```

The Vite development server proxies `/api` requests to `http://localhost:3000`. The frontend runs at `http://localhost:5173` (or `http://127.0.0.1:5173`); both local origins are allowed by default. The API liveness check is `GET http://localhost:3000/api/health/live`; readiness is `GET http://localhost:3000/api/health/ready` and returns `503` until MongoDB is connected.

## Environment configuration

Backend variables are documented in `backend/.env.example`:

| Variable | Required | Purpose |
|---|---:|---|
| `NODE_ENV` | No | Set to `production` for deployed environments. |
| `PORT` | No | HTTP port; defaults to `3000`. |
| `MONGODB_URI` | Yes | MongoDB connection string. |
| `JWT_SECRET` | Yes | Random signing secret, at least 32 bytes. |
| `GEMINI_API_KEY` | Yes | Google Gemini key. `GOOGLE_GENAI_API_KEY` is accepted as an alternative. |
| `FRONTEND_ORIGINS` | Production | Comma-separated exact browser origins, with no trailing slash. |
| `MONGODB_MAX_POOL_SIZE` | No | MongoDB connection pool cap; defaults to `10`, range `1`–`100`. |
| `TRUST_PROXY` | No | Set `true` behind one trusted reverse proxy (such as Render) so rate limits use the forwarded client IP. |

`frontend/.env.example` contains `VITE_API_BASE_URL`. Leave it blank for same-origin hosting; set it to the API origin when the frontend and API are hosted separately. This value is compiled into the frontend and must never contain a secret.

## API routes

All routes are prefixed with `/api`.

| Method | Route | Authentication | Purpose |
|---|---|---|---|
| `GET` | `/health` or `/health/live` | No | Liveness check. |
| `GET` | `/health/ready` | No | Readiness check including MongoDB connection state. |
| `POST` | `/auth/register` | No | Create an account and sign in. Passwords must be at least 12 characters and at most 72 UTF-8 bytes. |
| `POST` | `/auth/login` | No | Sign in and set the HTTP-only cookie. |
| `POST` | `/auth/logout` | Cookie | Revoke the current cookie token and clear it. |
| `GET` | `/auth/get-me` | Cookie | Return the current user's public profile. |
| `POST` | `/interview/` | Cookie | Generate and save an interview report. Multipart fields: `resume`, `selfDescription`, `jobDescription`. |
| `GET` | `/interview/` | Cookie | Return the latest 50 report summaries; `?limit=` accepts `1`–`100`. |
| `GET` | `/interview/report/:interviewId` | Cookie | Return one report owned by the current user. |
| `POST` | `/interview/resume/pdf/:interviewReportId` | Cookie | Generate and download a tailored PDF. |

## Security and operating limits

- Helmet security headers, exact-origin CORS, mutation-origin checks, bounded JSON/file/input sizes, and generic server error responses are enabled.
- Login/registration and report generation are rate limited. The built-in rate-limit store is process-local; use a shared store (for example Redis) before running multiple API instances.
- Uploaded PDFs are limited to 5 MB, checked for PDF signature, parsed in memory, and not persisted as uploaded files. Avoid large process counts or large upload limits without capacity testing.
- At most two Gemini/PDF generation jobs run concurrently per API process; excess requests receive `503` and can be retried.
- Password hashes are bcrypt; auth cookies are HTTP-only and secure in production. Production cookies use `SameSite=None` for separately hosted frontend/API origins, so keep `FRONTEND_ORIGINS` strict and serve both over HTTPS.
- JWT revocation stores a token hash, not the bearer token; MongoDB TTL indexes remove expired records. Startup migrates old raw-token blacklist records and creates the required indexes.
- Puppeteer reuses one browser process, closes each page in a `finally` block, disables page JavaScript, and does not permit outbound page requests. The browser sandbox remains enabled.
- MongoDB pools, report result sizes, request sizes, Gemini calls (90 seconds), and HTTP request timeouts are bounded. Graceful shutdown drains requests and closes HTTP, Chromium, and MongoDB connections, with a 120-second forced-exit ceiling.

## Checks

```powershell
cd backend
npm test
```

```powershell
cd frontend
npm run lint
npm run build
```

The backend tests do not require MongoDB or Gemini credentials. To verify the complete flow, run the API against a test database and Gemini key; never point tests at production data.

## Azure deployment preparation

The repository is arranged for separate frontend and backend deployments. Before release:

1. Create a MongoDB Atlas production database and restrict network access to the Azure backend's egress addresses (or use private networking). Use a least-privilege database user and TLS.
2. Deploy `backend/` to an Azure App Service running Node.js 22. Set the startup command to `npm start`; configure App Service build/deployment to install the backend lockfile (`npm ci`). Run the app as a non-root user and verify Chromium has the shared libraries Puppeteer needs. If App Service's built-in image cannot run the sandboxed browser, use a custom container with the required Chromium dependencies rather than disabling the browser sandbox.
3. Configure backend App Settings for `NODE_ENV=production`, `PORT` (provided by App Service), `MONGODB_URI`, `JWT_SECRET`, `GEMINI_API_KEY`, and `FRONTEND_ORIGINS` (the exact deployed frontend origin). Store secrets in Key Vault references; do not deploy `.env`.
4. If App Service is behind one trusted proxy, set `TRUST_PROXY=true`; verify the resulting client IP in a staging environment before relying on IP-based rate limits.
5. Deploy `frontend/` as an Azure Static Web App or equivalent. Set `VITE_API_BASE_URL` to the backend HTTPS origin when hosted separately, then build with `npm ci` and `npm run build`. For cookie reliability, prefer same-origin routing or custom frontend/API domains under the same site; browsers may block cookies between unrelated Azure-hosted domains.
6. Configure the frontend origin in backend `FRONTEND_ORIGINS`, confirm cookies work over HTTPS, and test registration, login, report generation, report ownership, logout, and PDF generation in a staging slot.
7. Configure `/api/health/ready` as the deployment health check; monitor application logs, MongoDB capacity, Gemini usage, and memory. Add a shared rate-limit store before scaling out, and define data-retention/deletion and backup policies before accepting real resumes.

Azure configuration and browser-library availability vary by App Service plan/image. Validate PDF generation and graceful shutdown in the exact Linux deployment environment before production traffic.
