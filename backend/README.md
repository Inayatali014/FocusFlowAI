# FocusFlow AI — Backend Placeholder

This directory is intentionally reserved for the future backend service (API server, authentication, AI orchestration, and persistence layer).

## Planned Scope

- **REST / GraphQL API** serving tasks, schedule blocks, focus sessions, and telemetry aggregates.
- **Authentication & RBAC** (JWT / OAuth2 with Google & Microsoft calendar scopes).
- **AI Prioritization & Coaching Service** replacing the deterministic frontend mock engine (`frontend/src/utils/recommendationEngine.js`).
- **Database & Migrations** following the schema blueprint in `../docs/database-design.md`.

> **Note:** No backend dependencies, environment secrets, or runtime servers are configured in this directory during Phase 1 (Frontend Foundation).
