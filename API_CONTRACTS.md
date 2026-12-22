# FocusFlow AI - API Contracts

Base prefix: `/api`. The implemented API uses JSON responses and the backend's `focusflow_token` HttpOnly cookie. Productivity endpoints below are proposals only; none currently exist.

## Implemented endpoints

| Method and route | Auth | Behavior |
| --- | --- | --- |
| `GET /api/health` | No | Service and MongoDB connected/degraded state |
| `POST /api/auth/register` | No; rate-limited | Create account, set auth cookie |
| `POST /api/auth/login` | No; rate-limited | Verify credentials, set auth cookie |
| `POST /api/auth/logout` | No | Clear auth cookie |
| `GET /api/auth/me` | Yes | Return current safe user |
| `GET /api/users/profile` | Yes | Return authenticated user's profile |
| `PATCH /api/users/profile` | Yes | Validate and update the authenticated user's profile |
| `GET /api/users/:id` | Yes + ownership | Same profile read, only when `:id` is the authenticated user |
| `PATCH /api/users/:id` | Yes + ownership | Same profile update, only when `:id` is the authenticated user |

### Request/response shapes

`POST /api/auth/register`

```json
{ "name": "Full Name", "email": "person@example.test", "password": "at-least-8-characters" }
```

The service also accepts `fullName` in place of `name`. Success is `201`:

```json
{ "user": { "id": "…", "fullName": "Full Name", "name": "Full Name", "email": "person@example.test", "roleTitle": "Product Lead", "role": "Product Lead", "initials": "FN", "dailyFocusGoalMinutes": 300, "dailyFocusGoalHours": 5, "peakWindowStart": "09:00", "peakWindowEnd": "11:30", "peakWindow": "9:00 AM – 11:30 AM", "createdAt": "…", "updatedAt": "…" } }
```

`password` and `passwordHash` are not returned. Email is trimmed/lowercased. Full name must be 2–80 characters; password 8–128; email must match the service's basic email format. Duplicate email returns `409`.

`POST /api/auth/login` accepts `{ "email": "...", "password": "..." }`; success is `200` with the same `{ "user": ... }` shape and cookie. Invalid email/password returns `401`; missing/invalid email or empty password returns `400`.

`POST /api/auth/logout` returns `200` `{ "message": "Logged out successfully." }` and expires the cookie.

`GET /api/auth/me` and profile GET routes return `200` `{ "user": <safe-user> }`. `GET /api/health` returns `200` when connected or `503` when database state is degraded, with `{ "status", "service", "environment", "database": { "connected", "name" } }`.

`PATCH /api/users/profile` accepts one or more of:

```json
{
  "fullName": "Full Name",
  "roleTitle": "Product Lead",
  "dailyFocusGoalMinutes": 300,
  "dailyFocusGoalHours": 5,
  "peakWindowStart": "09:00",
  "peakWindowEnd": "11:30"
}
```

Aliases accepted by the service: `name` for `fullName`, `role` for `roleTitle`. Minutes take precedence if both focus-goal representations are supplied. Goal must be 60–720 minutes (1–12 hours); name 2–80 chars; role 2–60 chars; each time must be a valid 24-hour `HH:MM`. Empty/no valid update returns `400`. A supplied `userId`, `_id`, or `id` that differs from the authenticated ID returns `403`. Success is `200` `{ "user": <safe-user> }`.

## Authentication, ownership, validation, and errors

- Authenticated requests send the cookie automatically from the frontend API client (`credentials: 'include'`). The cookie is HttpOnly, SameSite=Lax, Secure in production, and JWT-backed. Browser code must not read or store the token.
- Missing/invalid/expired authentication returns `401` with `{ "message": "..." }`. Profile ownership mismatch returns `403`.
- Auth register/login are limited to 50 attempts per 15-minute window per IP.
- API errors use JSON `{ "message": "..." }`; validation, malformed Mongoose identifiers, and duplicate database keys map to `400`, `400`, and `409` respectively. Unknown routes return `404` `{ "message": "API route not found." }`. Production 5xx responses hide internal error text.
- JSON request bodies are limited to 100 KB. CORS allows configured `CLIENT_URL` and local Vite origins outside production.
- Every future user-data query must use the authenticated ID from middleware, not a caller-provided `userId`. For nested references, verify referenced records belong to that same user.

## Proposed contracts (not implemented)

Use the existing `/api` prefix and cookie auth. These are design proposals, not available routes:

| Module | Proposed endpoint | Contract intent |
| --- | --- | --- |
| Tasks | `GET /api/tasks`, `POST /api/tasks`, `GET /api/tasks/:taskId`, `PATCH /api/tasks/:taskId`, `DELETE /api/tasks/:taskId` | Owner-scoped task CRUD; list supports validated filters, sorting, and pagination; mutation responses return `{ "task": ... }`, collection response `{ "tasks": [...], "page": ..., "limit": ..., "total": ... }`. |
| Planner | `GET /api/schedule?from=...&to=...`, `POST /api/schedule/blocks`, `PATCH /api/schedule/blocks/:blockId`, `DELETE /api/schedule/blocks/:blockId` | Owner-scoped time blocks; use ISO-8601 timestamps with explicit timezone semantics; reject invalid intervals/conflicts with `409` and structured details. |
| Intelligence | `GET /api/insights?from=...&to=...` | Deterministic, owner-scoped aggregates with range and units; response `{ "range": ..., "metrics": ..., "series": [...] }`. Define metric formulas before shipping. |
| Coach | `POST /api/coach/sessions/:sessionId/messages` or `POST /api/coach/suggestions` | Authenticated prompt and explicit context selection; response contains validated text and suggested actions only. Applying an action must go through a deterministic existing domain endpoint and require user confirmation. |
| Workload | `GET /api/workload?from=...&to=...` | Deterministic owner-scoped capacity/commitment summary, assumptions, and explainable overload indicators. |

For all proposed routes: validate input at the API boundary, document status codes and error details, cap list/range sizes, and test cross-user access denial. Do not expose provider credentials or pass raw database documents to clients.
