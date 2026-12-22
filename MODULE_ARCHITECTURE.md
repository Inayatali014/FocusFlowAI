# FocusFlow AI - Proposed Module Architecture

> This is a proposed design for five product modules. Module routes and placeholder pages exist, but the module workflows, endpoints, and persistent productivity data are not implemented. Existing models are scaffolding only unless noted otherwise.

## 1. Smart Task Management

- **Purpose:** Capture and organize tasks, make priority and status visible, and help users decide what to do next.
- **Responsibilities:** Task CRUD; sorting/filtering/search; priority and due-date handling; task completion; optional subtasks, bulk operations, and prioritization.
- **Inputs:** Authenticated user, task title/description, priority, category, estimate, due time, deep-work flag, and status changes.
- **Outputs:** User-owned task records, filtered/sorted task lists, completion state, and concise task summaries/metrics.
- **Dependencies:** User identity/profile; Planner for optional scheduled blocks; Productivity Intelligence for historical metrics; Coach for planning context.
- **Frontend:** Replace `/tasks` placeholder with task list/board views, capture/edit forms, filters, and accessible status controls. Reuse shared badges, cards, modal, shell, and API client.
- **Backend:** Authenticated task routes, validation, owner-scoped service queries, persistence, and stable response/error shapes.
- **Business logic:** Validate title and estimate; maintain `completedAt` when completion changes; derive urgency from due time rather than trusting a client-supplied label; enforce that only the owner can read/update/delete.
- **Integration points:** `Task` schema already exists; current dashboard task shape is mock-specific and needs an explicit API-to-UI mapping. Planner may reference a task by ID.

## 2. Smart Planner

- **Purpose:** Turn task intentions into a feasible calendar of work and focus blocks.
- **Responsibilities:** Day/week views, manual and suggested time-blocking, conflict detection, rescheduling, schedule status, and (later) external calendar synchronization.
- **Inputs:** Owner's tasks, estimates, due dates, focus preferences/peak window, existing blocks, and optional calendar availability.
- **Outputs:** Ordered time blocks, conflict/validation results, and schedule changes.
- **Dependencies:** Smart Task Management for task details; user profile for focus preferences; Workload Intelligence for capacity; Coach may consume the proposed plan.
- **Frontend:** Implement `/planner` calendar/grid, drag/drop only with accessible alternatives, block create/edit, conflict explanation, and responsive navigation.
- **Backend:** Owner-scoped schedule CRUD and a deterministic scheduling/conflict service. Keep calendar-provider credentials and sync logic server-side.
- **Business logic:** A block must have valid start/end and positive duration; detect overlap for the same user; do not silently overwrite manually placed work; handle time zones and daylight-saving transitions explicitly.
- **Integration points:** `ScheduleBlock` model has optional `taskId`, `startTime`, `endTime`, type/status fields. Current model uses string times and lacks a date/timezone field, so revisit schema before multi-day scheduling.

## 3. Productivity Intelligence

- **Purpose:** Explain patterns in completed work and focus sessions so users can make better planning decisions.
- **Responsibilities:** Aggregate trends, goal attainment, focus time, completion rates, estimates versus actuals, and meaningful comparisons over selected ranges.
- **Inputs:** User-owned completed tasks, schedule blocks, focus-session durations, goals, and time range.
- **Outputs:** Aggregated series and clearly defined metrics; insights should include their period and calculation basis.
- **Dependencies:** Task Management, Planner, and Workload data; user time zone/preferences.
- **Frontend:** Replace `/insights` placeholder with accessible charts, explicit axes/units, date-range controls, and text summaries/empty states.
- **Backend:** Provide deterministic, paginated/range-bounded aggregation endpoints; avoid fetching whole histories into the browser.
- **Business logic:** Define focus-time and completion denominators; handle missing data and partial weeks; keep aggregation consistent with user time zone; do not infer causation from correlation.
- **Integration points:** Recharts is already used on Overview. `FocusSession` and `Task` schemas provide partial source data but lack wired writes and aggregation APIs.

## 4. AI Productivity Coach

- **Purpose:** Offer optional personalized planning prompts and coaching grounded in the user's own work context.
- **Responsibilities:** Interpret a user's request, summarize relevant context, propose next steps or a daily check-in, and explain recommendations. It must not be the source of truth for task or schedule mutations.
- **Inputs:** Explicit user prompt plus minimum necessary, authorized task/profile/plan/aggregate context; include time zone and clear context dates when required.
- **Outputs:** Structured suggestion/message, rationale, and optional proposed actions requiring user confirmation.
- **Dependencies:** Task Management, Planner, and Productivity Intelligence for context; shared AI provider adapter and privacy controls.
- **Frontend:** Replace `/coach` placeholder with conversation/check-in UI, loading/error states, context disclosure, and confirmation before applying changes.
- **Backend:** Authenticated orchestration endpoint, context builder, provider adapter, schema-validated output, rate/usage limits, and audit-safe operational logging.
- **Business logic:** Treat model output as untrusted; validate actions against the authenticated user's data and deterministic constraints; never allow a model to directly mutate records or grant access.
- **Integration points:** The current overview recommendation engine is deterministic client-side demo logic, not an AI service. `AiRecommendation` is an unused persistence model.

## 5. Workload Intelligence

- **Purpose:** Help users see expected effort versus available capacity and identify overload early.
- **Responsibilities:** Summarize committed work, daily/weekly capacity, deadlines, estimates, and potential over-capacity periods.
- **Inputs:** User-owned incomplete tasks, estimates, due dates, scheduled blocks, focus goal/preferences, and the requested planning horizon.
- **Outputs:** Capacity/commitment totals, transparent overload indicators, and explainable suggestions to redistribute work.
- **Dependencies:** Smart Task Management and Smart Planner; profile goals; Productivity Intelligence for estimate accuracy where available.
- **Frontend:** Replace `/workload` placeholder with capacity views, clear units/time horizons, accessible charts, and non-alarmist guidance.
- **Backend:** Deterministic aggregations and forecasting first; persist only derived data if there is a measured need.
- **Business logic:** Define available capacity versus focus goal; avoid double counting tasks already represented by blocks; disclose incomplete estimates; treat risk indicators as advisory.
- **Integration points:** `Task.estimatedMinutes`, schedule blocks, and user focus goal exist in schemas, but no workload calculation or API exists.

## Shared architecture and dependencies

```text
User/Auth/Profile
       |
Task Management ---- Planner
       |                |
       +---- Productivity Intelligence ---- Workload Intelligence
                         |                         |
                         +------ AI Coach ----------+
```

- **Shared platform:** Cookie-based auth, owner-scoped services, request validation, common error format, API client, date/time-zone conventions, design tokens, accessible components, and observability with secret-safe logs.
- **Data boundaries:** Every productivity record and query must be scoped by authenticated `userId`; never trust a client-supplied owner ID.
- **AI boundary:** AI can draft recommendations; deterministic backend services validate feasibility and own persisted changes. Coach, recommendations, and workload should be explicit about data used and any uncertainty.
- **Implementation order:** First persist and expose tasks; then Planner; then establish reliable activity data for Intelligence and Workload; introduce Coach after privacy, provider, and confirmation flows are agreed.
