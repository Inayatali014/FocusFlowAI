# FocusFlow AI - Development Rules

## Existing conventions

- Frontend uses JavaScript ES modules, React function components/hooks, JSX, and named component exports; follow nearby files' formatting and import conventions.
- Keep generic primitives in `frontend/src/components/ui`, reusable shared pieces in `common`, shell pieces in `layout`, and page-specific composition in `pages`/feature components.
- Keep mock seeds in `frontend/src/data`, API calls in `frontend/src/services`, shared state in contexts, and pure calculations in `frontend/src/utils`.
- Backend uses Node ES modules and named controller/service functions. Keep routes thin, controllers responsible for HTTP mapping, services responsible for validation/business operations, and Mongoose schemas in `backend/src/models`.
- Reuse existing CSS custom properties (`--ff-*`), `ff-*` shared classes, common components, Tailwind responsive utilities, and React Router patterns. Avoid parallel design tokens or one-off primitives without need.

## API, validation, and data ownership

- Validate and normalize all client input on the backend, even when forms have client-side validation. Use explicit allowlists for mutable fields; never pass arbitrary request bodies into MongoDB updates.
- Return stable JSON response and `{ "message": "..." }` error shapes consistent with existing APIs; preserve appropriate status codes and don't leak stack traces or internal details.
- Require authentication for private data. Derive owner IDs from `req.userId`; do not trust a submitted `userId`. Scope reads, updates, deletes, aggregations, and referenced-record lookups to the authenticated user.
- For any ID-based route, verify ownership before access. Add negative cross-user tests for every new resource family.
- Keep authentication secrets and provider credentials server-side. Do not store JWTs in localStorage/sessionStorage; use the existing credentialed HttpOnly cookie pattern unless a reviewed design changes it.
- Return safe serialized models only; never expose password hashes or private provider payloads.

## Frontend components and UX

- Compose pages from reusable components; keep view-specific state local and cross-page state in an established provider/service rather than duplicating global state.
- Include loading, empty, success, and actionable error states for asynchronous operations. Do not make mock interactions appear persisted.
- Preserve responsive behavior, keyboard operation, visible focus, semantic labels, and accessible chart descriptions.

## Testing and verification

- Add focused backend tests for new routes/services, validation boundaries, error mappings, and unauthorized/cross-user access. Use the existing Node test runner (`cd backend; npm test`).
- For frontend changes, run the smallest applicable checks; available project scripts are `cd frontend; npm run lint` and `npm run build`. No frontend test script currently exists.
- Integration tests and `backend` database verification need a properly configured test/development MongoDB. Never point destructive/cleanup tests at production data.
- Verify expected behavior, not only that a command exits successfully. Document unverified assumptions and do not claim tests passed if they were not run.

## Configuration and secret handling

- Do not commit `.env` files, API keys, database credentials, tokens, or real user data. Keep `.env` local and use deployment secret management.
- Document variable names only; never copy values into source, docs, logs, screenshots, or command output.
- Backend environment variables currently used are `MONGODB_URI`, `JWT_SECRET`, `PORT`, `NODE_ENV`, `CLIENT_URL`, `JWT_EXPIRES_IN`, and optional `DNS_SERVERS`; frontend uses optional `VITE_API_URL`. `VITE_*` values are public build-time configuration and must never contain secrets.
- Fail explicitly for missing required config; do not add silent fallback behavior for private data or security controls.

## Git and collaboration

- Keep changes narrowly scoped, inspect the working tree first, and preserve unrelated user changes.
- Use descriptive branches and commits; do not commit generated build output, local environment files, or unrelated formatting churn.
- Review the diff before committing, run relevant checks, and use small, reversible commits. Do not rewrite shared history or amend commits unless requested.
- Update directly related documentation when behavior, contracts, or setup instructions change.

## FocusFlow AI design philosophy

- Minimal, approachable, consistent UI; useful information before secondary information.
- Clear visual hierarchy, readable typography, and appropriate whitespace.
- Support dark and light viewing modes and use consistent design tokens.
- Build responsive layouts for narrow and wide screens.
- Charts need meaningful labels, units, and axes, with accessible summaries/alternatives.
- Avoid redundant cards, metrics, and explanatory text; prefer one clear signal over repeated decoration.
