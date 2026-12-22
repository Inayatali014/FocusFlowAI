# FocusFlow AI - Project Context

## Purpose

FocusFlow AI is a productivity workspace intended to help people choose useful work, plan focus time, understand their productivity, and manage workload. The current repository is an early full-stack foundation: account registration, login, profile persistence, and MongoDB connectivity are implemented; productivity workflows are mostly browser-local demo state. Do not treat dashboard mock recommendations as provider-backed AI.

## Stack and packages

- Frontend: React 19, Vite 8, JavaScript/JSX, React Router 7, Tailwind CSS 4, Lucide React, Recharts.
- Backend: Node.js ES modules, Express 4, Mongoose 8 / MongoDB, bcryptjs, jsonwebtoken, cookie-parser, cors, dotenv, express-rate-limit.
- Frontend package scripts are in `frontend/package.json`; backend scripts are in `backend/package.json`. There is no root `package.json`.

## Repository map

```text
backend/
  src/
    config/       Environment loading and MongoDB connection
    controllers/  HTTP handlers
    middleware/  Authentication, rate limiting, error and 404 handlers
    models/       Mongoose schemas and model exports
    routes/       Express routers
    scripts/      Manual database verification
    services/     Authentication and profile business logic
    utils/        AppError, JWT cookie helpers, safe user serialization
  tests/          Node built-in test runner API tests
frontend/
  src/
    assets/       Brand artwork
    components/   Reusable UI, auth, common, layout, and dashboard parts
    context/      Auth, mock productivity state, and theme contexts
    data/         Demo dashboard data and navigation config
    hooks/        Reusable UI hooks
    layouts/      Authenticated application shell
    pages/        Auth, overview, profile, and module routes
    services/     Fetch-based API client
    utils/        Date, mock recommendation, and dashboard metric helpers
docs/             Existing architecture, data-design, and roadmap notes
design/           Design reference and design-system notes
```

## Frontend architecture and routes

`frontend/src/main.jsx` mounts `App` in React StrictMode. `App.jsx` nests Theme, Auth, and FocusFlow providers and defines BrowserRouter routes. `/login` and `/register` are public-only; authenticated routes pass through `ProtectedRoute` and the shared `AppLayout`.

| Route | Current behavior |
| --- | --- |
| `/login`, `/register` | Functional auth screens calling the backend |
| `/` | Interactive overview assembled from dashboard components; productivity data is seeded/local state |
| `/profile` | Reads and updates the authenticated user's backend profile; includes theme selection and logout |
| `/tasks`, `/planner`, `/insights`, `/coach`, `/workload` | Navigable `ComingSoonPage` placeholders, not module implementations |
| Other paths | Redirect to `/` |

`AuthContext` restores the session through `/api/auth/me`; `FocusFlowContext` holds mock tasks, schedule, weekly data, recommendations, notifications, and the focus timer in React state. These are not persisted to the backend. `ThemeContext` switches dark/light CSS custom-property themes and stores the preference in localStorage (`focusflow-theme`).

## Backend architecture and routing

`backend/src/server.js` connects to MongoDB before listening. `createApp()` in `backend/src/app.js` configures credentialed CORS, JSON parsing (100 KB limit), cookie parsing, health status, routers, then 404/error handlers. Routes are grouped under `/api/auth` and `/api/users`. Controllers delegate work to service functions; schemas are in `models/`.

Implemented API routes are listed with request/response details in [API_CONTRACTS.md](./API_CONTRACTS.md). No task, schedule, focus-session, notification, or recommendation API routes currently exist.

## Data models and relationships

Mongoose models are `User`, `Task`, `ScheduleBlock`, `FocusSession`, `AiRecommendation`, and `Notification`.

- `User` owns profile/authentication fields; password hashes are excluded from normal queries.
- The other five schemas include indexed `userId` ObjectId fields referencing `User`.
- `ScheduleBlock` and `FocusSession` can optionally reference `Task` through `taskId`.
- These are schema references, not enforced relational constraints. The productivity models have no API/service implementation yet, and existing demo state does not populate them.

`User` stores full name, normalized unique email, password hash, role title, daily focus goal minutes, and peak-window start/end. All schemas use Mongoose timestamps.

## Authentication and authorization

Passwords are validated in the auth service and hashed with bcryptjs (12 salt rounds). Login/register issue a signed JWT in an HttpOnly, SameSite=Lax cookie named `focusflow_token`; Secure is enabled in production. The browser sends credentials with each API request. `requireAuth` verifies the cookie and reloads the user; protected user routes use the authenticated ID. ID-addressed profile endpoints additionally use `requireOwnership`, and profile updates reject a different user ID supplied in the body. Public user responses pass through `toSafeUser`.

The current implementation has no role-based permissions or OAuth. Auth routes are rate-limited (50 requests per 15 minutes per IP).

## Environment variable names

Names below are referenced in source; values are intentionally omitted. Backend loads a backend `.env` first, then a root `.env`, or process environment. Never inspect, log, commit, or expose secret values.

- Backend: `MONGODB_URI` (required), `JWT_SECRET` (required), `PORT`, `NODE_ENV`, `CLIENT_URL`, `JWT_EXPIRES_IN`, `DNS_SERVERS` (optional DNS override).
- Frontend: `VITE_API_URL` (optional API base override; default base is `http://localhost:5000/api`).

## Design and themes

The current style system is in `frontend/src/index.css`: Tailwind v4 plus FocusFlow CSS custom properties (`--ff-*`) for surfaces, text, borders, semantic colors, shadows, and charts. Dark and light modes are implemented and persist locally; dark is the fallback. Typography uses Inter with Manrope for headings. Primary accent is purple (`#795BFF`); responsive layouts use Tailwind utilities and shared `AppLayout`. See `design/README.md` for the dark palette/design reference; the stylesheet also defines corresponding light values.

## Tests and development commands

Run commands from the indicated package directory:

```powershell
cd backend
npm test             # node --test tests/*.test.js; auth/profile integration tests use MongoDB
npm run verify:db    # creates, reads, and removes a temporary Task; requires MongoDB
npm run dev          # Node watch server
```

```powershell
cd frontend
npm run dev
npm run build
npm run lint         # oxlint
```

The backend test suite depends on a working MongoDB connection and required backend environment. There is no frontend test script or root-level test runner currently.

## Maintenance note

Some checked-in overview documents describe the backend as future work. They predate the current backend/auth implementation. Confirm source before relying on older `README.md`, `AI_CONTEXT.md`, or `docs/` claims.
