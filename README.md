# CLAUSE Electric Rickshaw — Full-Stack MERN Application

Production-structured catalogue and owner management application built with **React 19 + TypeScript + Tailwind CSS v4 + Vite**, **Express 5 + TypeScript**, **Node.js (ESM)**, **Mongoose 9**, and **MongoDB**.

## Project Structure

```text
├── package.json                # npm workspaces (server, client) & scripts
├── compose.yaml                # Local MongoDB 8.0 + Mongo Express (Kiri or Docker)
├── start-db.ts                 # Starts Kiri Compose MongoDB and launches Express
├── Dockerfile                  # Multi-stage production container image
├── .dockerignore
├── .env.example                # Environment variable template
├── data/images/                # Persistent vehicle image storage (gitignored)
├── scripts/dev.ts              # Runs backend & Vite dev server concurrently
├── server/                     # Express + Mongoose TypeScript REST API
│   ├── tsconfig.json
│   ├── src/
│   │   ├── index.ts            # Bootstrapping & graceful shutdown
│   │   ├── app.ts              # Express app, Helmet CSP, CORS, routes, SPA fallback
│   │   ├── config/             # Environment validation & MongoDB connection
│   │   ├── models/             # Admin, SiteSetting, Category, Vehicle, Session (TTL)
│   │   ├── validators/         # Zod request schemas & inferred types
│   │   ├── middleware/         # Auth, Origin verification, rate limiting, errors
│   │   ├── services/           # Business logic (auth, catalog)
│   │   ├── controllers/        # HTTP controllers
│   │   ├── routes/             # /api, /api/auth, /api/admin
│   │   ├── types/              # Domain DTOs & Express Request augmentation
│   │   ├── scripts/migrate.ts  # Idempotent MongoDB schema migration
│   │   └── utils/              # AppError, constants, imageStorage, logger
│   └── tests/api.test.ts       # Node test suite (unit + optional MongoDB E2E)
└── client/                     # React 19 + TypeScript + React Router 7 + Vite SPA
    ├── tsconfig.json
    ├── public/logo.webp
    └── src/
        ├── api/client.ts       # Typed fetch client with structured errors
        ├── context/            # SiteContext & AuthContext
        ├── components/         # Public UI & admin management components
        ├── pages/              # Home, About, Models, Contact, Admin, 404
        ├── styles/global.css   # Tailwind CSS v4 theme & base styles
        ├── types/index.ts      # Shared frontend types
        └── utils/              # Formatting, image resizing, metadata hook
```

## Quick Start (Local Development)

### 1. Install dependencies
```bash
npm install
```

### 2. Start MongoDB + Built App (Kiri or Docker)

#### Option A: Kiri (Default)
With [Kiri](https://runkiri.com) installed and running (`kiri start`), run:
```bash
npm run build
npm run start:db
```
Or on Windows, double-click `START-DATABASE-WINDOWS.bat`.

- Start DB manually: `kiri compose --env-file .env.local up -d --wait`
- Stop DB: `npm run stop:db` (or `kiri compose --env-file .env.local stop`)
- Inspect containers: `kiri ps` or `kiri compose --env-file .env.local ps`
- Troubleshoot runtime: `kiri doctor` / `kiri engine status`

#### Option B: Docker (Docker Desktop / Docker Engine with Compose v2)
`compose.yaml` is standard Docker Compose syntax and works identically with Docker. If you have `.env.local` (create it with `DB_PASSWORD=<random-hex>` and `ROOT_PASSWORD=<random-hex>` if missing), run:
```bash
docker compose --env-file .env.local up -d --wait
npm run build
npm start
```
If both Kiri and Docker are installed and Kiri is the active context, target Docker explicitly with `--context default`:
```bash
docker --context default compose --env-file .env.local up -d --wait
```
- Stop DB: `docker compose --env-file .env.local stop`
- Inspect containers: `docker compose --env-file .env.local ps`
- Never pass `-v` / `--volumes` to `down` unless you intend to erase database data.

#### Local URLs
- Public site: `http://localhost:3000/` (dev) or `http://localhost:4000/` (built)
- Owner admin: `http://localhost:3000/admin` (dev) or `http://localhost:4000/admin` (built)
- Backend API: `http://localhost:4000/api`
- MongoDB: `127.0.0.1:27017`
- Mongo Express: `http://localhost:8081` (user `clause`, password `DB_PASSWORD` in `.env.local`; override host port with `MONGO_EXPRESS_PORT` if needed)

On first boot, collection schema validators and indexes are initialized and a one-time random owner password is printed to the terminal. It is stored only as a salted hash in MongoDB (`clause.admins`). Add categories, vehicles, and business details from `/admin`.

### 3. Live Development Mode (Hot Reload)
Make sure MongoDB is running and `.env` or `.env.local` has `MONGODB_URI` (or `DB_PASSWORD`), then run:
```bash
npm run dev
```
- React/Vite dev server: `http://localhost:3000` (proxies `/api` and `/images` to Express)
- Express API server: `http://localhost:4000`

## API Endpoints

### Public
- `GET /api/health` — Readiness check (database status, mode, uptime)
- `GET /api/catalog` — Site settings, categories, and visible vehicles
- `GET /api/site` — Business & contact settings
- `GET /api/categories` — All categories
- `GET /api/vehicles` — Visible vehicles (supports `?category=<name>` and `?q=<search>`)
- `GET /api/vehicles/:id` — Single vehicle details
- `GET /images/:filename` — Safe image serving (traversal-protected, hides drafts when `LIVE=yes`)
- `GET /robots.txt` & `GET /sitemap.xml` — Dynamic SEO files

### Authentication (`/api/auth`)
- `GET /api/auth/me` — Session check
- `POST /api/auth/login` — Owner sign-in (`{ password }`, rate-limited)
- `POST /api/auth/logout` — Destroys server session and clears cookie
- `PUT /api/auth/password` — Change password (requires auth, invalidates all sessions)

### Admin (`/api/admin`, requires `sid` HttpOnly session cookie)
- `GET /api/admin/overview` — Full site settings, categories, and all vehicles (including drafts)
- `PUT /api/admin/site` — Update business & contact details
- `POST /api/admin/categories` — Add category
- `PUT /api/admin/categories/:id` — Rename category
- `DELETE /api/admin/categories/:id` — Delete unused category (`409` if models still use it)
- `POST /api/admin/vehicles` — Create model (supports up to 5 resized JPEG uploads)
- `PUT /api/admin/vehicles/:id` — Update model, photos, specs, and approval flag
- `DELETE /api/admin/vehicles/:id` — Delete model

## Security Practices
- `scrypt` password hashing with per-password random salt and `timingSafeEqual`
- MongoDB TTL-indexed sessions storing only SHA-256 token digests (survives restarts, never exposes raw tokens)
- `HttpOnly`, `SameSite=Strict`, and `Secure` (HTTPS) session cookies
- `Origin` validation on state-changing API requests + `helmet` CSP + `cors` allowlist
- `express-rate-limit` protection on API and login endpoints (note: configure a Redis store when running multiple replicas)
- `zod` schema validation on every request body/param and prototype-pollution filtering on vehicle `specs`
- Scoped body limits (`22 MB` only on `/api/admin`, `16 KB` elsewhere)
- Strict JPEG magic-byte/size validation and safe path resolution on image storage and serving
- Replaced image files are retained on disk for recovery

## Scripts
- `npm run dev` — Start Express (`tsx watch`) + Vite dev server
- `npm run typecheck` — Strict TypeScript check for server, tests, and client
- `npm run build` — Compile `server/dist` (`tsc`) and build `client/dist` (`vite build`)
- `npm start` — Run compiled production Express server (`node server/dist/index.js`)
- `npm run migrate` — Run idempotent MongoDB collection migration
- `npm run admin:create -- <password>` — Create/update the owner admin in MongoDB and sign out existing sessions (omit password to generate one)
- `npm test` — Run TypeScript unit tests via `tsx --test` (plus MongoDB E2E when `MONGODB_URI` is set)

## Running Tests
Unit tests:
```bash
npm test
```
With MongoDB integration test:
```bash
MONGODB_URI="mongodb://clause:<password>@127.0.0.1:27017/clause?authSource=admin" npm test
```

## Production Deployment (VPS)
1. Build the frontend: `npm run build`
2. Set environment variables (`NODE_ENV=production`, `MONGODB_URI`, `SITE_URL=https://your-domain`, `LIVE=yes`, `DATA_DIR=/var/lib/clause/data`, `TRUST_PROXY=yes`).
3. Run `npm start` behind an HTTPS reverse proxy (e.g. Nginx/Caddy) with a 22 MB max request body size for `/api/admin`.
4. Back up both MongoDB and `DATA_DIR` regularly.
5. Only set `LIVE=yes` after verifying models, prices, images, and showroom address.

### Recover Lost Owner Password
The owner password is stored only in MongoDB (`clause.admins`) as a salted `scrypt` hash. Reset it with `npm run admin:create -- <new-password>` (or omit the password to generate one); do not put the password in environment files. Inside Docker: `docker compose -f infra/docker-compose.yml exec backend node server/dist/scripts/createAdmin.js`.
