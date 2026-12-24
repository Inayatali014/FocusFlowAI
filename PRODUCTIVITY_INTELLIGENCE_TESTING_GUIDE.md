# FocusFlow AI — Module 3: Productivity Intelligence Testing Guide

Use this checklist to manually verify **Productivity Intelligence** (`/insights`), its backend API, deadline & adherence calculations, focus-session empty/data states, and Gemini AI insights.

---

## A. Prerequisites

- **Node.js** installed (v18+ recommended; current workspace uses v24).
- **MongoDB Atlas** cluster reachable (ensure your current IP is whitelisted under **Network Access**).
- **Environment variables** in `backend/.env` or workspace root `.env`:
  - `MONGODB_URI` (required)
  - `JWT_SECRET` (required)
  - `PORT` (optional, defaults to `5000`)
  - `CLIENT_URL` (optional, defaults to `http://localhost:5173`)
  - `GEMINI_API_KEY` (optional — required only for AI Insights)
  - `GEMINI_MODEL` (optional, defaults to `gemini-2.5-flash`)
- **No new npm packages** were added for Module 3.

---

## B. Running the Application

**Terminal 1 — Backend**
```bash
cd backend
npm run dev
```
Expected output:
```
[DB] Connected to MongoDB (... db=focusflow ...)
[Server] FocusFlow API listening on http://localhost:5000 (development)
```

**Terminal 2 — Frontend**
```bash
cd frontend
npm run dev
```
Open `http://localhost:5173/`, sign in (or register a fresh account for clean testing), and click **Productivity Insights** (`/insights`) in the sidebar.

---

## C. Feature-by-Feature Manual Testing

1. **Productivity Overview KPIs**
   - Verify all 6 cards render: **Total Tasks**, **Completed**, **Pending**, **Overdue**, **Completion Rate**, **On-Time Rate**.
   - With zero tasks, confirm percentages display **`—`** (never `NaN%` or misleading `0%`).
   - Confirm `Completed + Pending = Total Tasks` (no double counting).
2. **Time Filters**
   - Switch between **Today**, **This Week**, **This Month**, and **Custom**.
   - Verify the date range label next to **Refresh** updates each time.
   - In **Custom**, test:
     - Start date after end date → confirm inline validation error (`Start date cannot be after end date.`).
     - Valid 14-day range → daily buckets.
     - Valid 60-day range → automatically switches trend granularity to **Weekly**.
   - Click **Refresh** and confirm metrics reload cleanly.
3. **Productivity Trends & Planned vs. Completed Charts**
   - Confirm **Completion Trend** shows **Completed** (green) and **Pending** (amber) bars with labeled axes and hover tooltips.
   - Confirm **Planned vs. Completed** shows **Planned** (violet) and **Done** (blue) bars when tasks are scheduled in Smart Planner, or the empty state (`No scheduled tasks yet`) when none exist.
4. **Deadline Performance**
   - Verify **Completed Tasks** (`Completed Early`, `Completed On Time`, `Completed Late`, `Completed (No Deadline)`) are visually separated from **Active Queue** (`Currently Overdue`, `Upcoming Deadlines`, `Pending (No Deadline)`).
   - Confirm a completed task with a past due date is **NOT** counted under `Currently Overdue`.
5. **Schedule Adherence**
   - Before scheduling tasks in `/planner`, confirm the card displays `Insufficient planner history` with a link to Smart Planner.
   - Schedule 2 tasks for this week in `/planner` and complete 1 of them in `/tasks` → refresh `/insights` and confirm `Planned Tasks: 2`, `Completed Planned: 1`, `Incomplete / Missed: 1`, and **`50%`**.
   - Confirm the footer note accurately discloses that rescheduling history is not yet tracked.
6. **Focus & Time Analysis**
   - Because FocusFlow does not yet persist `FocusSession` logs from the Overview timer, confirm the card honestly shows **`No tracked focus sessions yet`** (and never substitutes task `estimatedMinutes`!).
   - *(Optional)* If you insert a test `FocusSession` document in MongoDB for your user ID with `elapsedSeconds: 1800`, refresh `/insights` and verify `Total Tracked: 30m`, `Sessions: 1`, `Avg Duration: 30m`.
7. **AI-Powered Productivity Insights**
   - Verify the card is clearly labeled **`AI Interpretation`**, separate from factual metrics above.
   - Confirm AI is **not** called automatically on filter changes (only when clicking **Generate Insights**).

---

## D. Data Scenarios & Expected Results

Create tasks under a clean test user (or via `/tasks`) to verify every edge case:

| Scenario | How to create | Expected Result on `/insights` (`This Week` / `This Month`) |
| --- | --- | --- |
| **Empty dataset** | New account with 0 tasks | All counts `0`, rates `—`, empty states shown in both charts, AI card shows insufficient data |
| **Pending only** | Create 2 active tasks due tomorrow | Total `2`, Completed `0`, Pending `2`, Completion Rate `0%`, On-Time Rate `—` |
| **Overdue task** | Create active task with yesterday's date | Counted in `Overdue` and `Currently Overdue` (red) |
| **Completed on time** | Task due today → mark Completed today | `Completed On Time: +1`, `On-Time Rate: 100%`, NOT overdue |
| **Completed early** | Task due tomorrow/next week → mark Completed today | `Completed Early: +1`, included in `On-Time Rate` numerator |
| **Completed late** | Task due yesterday → mark Completed today | `Completed Late: +1`, NOT counted in `Currently Overdue`, lowers `On-Time Rate` |
| **No deadline** | Create task with empty due date & complete it | Counted in `Completed (No Deadline)`; excluded from `On-Time Rate` denominator |
| **Missing `completedAt`** | Legacy MongoDB doc with `status: 'Completed'`, `dueAt` set, `completedAt: null` | Shown in `Missing Completion Date`, excluded from `On-Time Rate` denominator |

---

## E. API Testing (Postman / curl)

All `/api/insights` endpoints require the `focusflow_token` HTTP-only auth cookie (sign in via `POST /api/auth/login` first).

### 1. Get Productivity Analytics
- **Method & URL:** `GET http://localhost:5000/api/insights`
- **Query Params:**
  - `period`: `today` | `week` | `month` | `custom` (default: `week`)
  - `startDate`: `YYYY-MM-DD` (required when `period=custom`)
  - `endDate`: `YYYY-MM-DD` (required when `period=custom`)
- **Unauthenticated check:** Should return **`401`**.
- **Invalid custom range check:** `GET /api/insights?period=custom&startDate=2026-12-20&endDate=2026-12-01` → **`400`**.
- **Response structure:**
```json
{
  "range": { "period": "week", "startDate": "...", "endDate": "...", "dayCount": 7, "label": "...", "timezone": "...", "todayStr": "..." },
  "overview": { "totalTasks": 0, "completedTasks": 0, "pendingTasks": 0, "overdueTasks": 0, "totalOverdueAllTime": 0, "completionRate": null, "onTimeCompletionRate": null, "onTimeEligibleCount": 0 },
  "comparison": { "previousPeriodLabel": "...", "previousTotalTasks": 0, "previousCompletedTasks": 0, "previousCompletionRate": null, "completedDelta": null, "completionRateDelta": null },
  "deadlinePerformance": { "completedEarly": 0, "completedOnTime": 0, "completedLate": 0, "completedNoDeadline": 0, "completedMissingTimestamp": 0, "currentlyOverdue": 0, "upcomingDeadlines": 0, "noDeadlinePending": 0 },
  "scheduleAdherence": { "hasData": false, "plannedTasks": 0, "completedPlannedTasks": 0, "incompletePlannedTasks": 0, "missedMarkedTasks": 0, "completedUnplannedTasks": 0, "adherenceRate": null, "standaloneTimeBlocks": 0, "scheduledTimeBlockMinutes": 0, "reschedulingHistoryAvailable": false, "note": "..." },
  "focusAnalysis": { "hasData": false, "sessionCount": 0, "totalTrackedMinutes": null, "avgSessionMinutes": null, "completedTasksTimeMinutes": null, "note": "..." },
  "trends": { "granularity": "daily", "buckets": [] },
  "categoryBreakdown": [],
  "dataQuality": { "totalTasksAllTime": 0, "tasksInPeriod": 0, "hasEnoughHistoryForAi": false, "missingCompletionTimestamps": 0 }
}
```

### 2. Get AI Status
- **Method & URL:** `GET http://localhost:5000/api/insights/ai/status`
- **Response:** `{ "available": true|false, "provider": "gemini"|null, "model": "..."|null, "message": "..." }`

### 3. Generate AI Productivity Insights
- **Method & URL:** `POST http://localhost:5000/api/insights/ai/generate`
- **Body:** `{ "period": "week" }` (or `{ "period": "custom", "startDate": "2026-12-01", "endDate": "2026-12-20" }`)
- **Rate limit:** `40` requests per `15` minutes per IP.
- **Note:** Never returns `GEMINI_API_KEY` or raw provider errors.

### 4. User Isolation Check
- Log in as User A, note their numbers. Log in as User B and confirm `GET /api/insights` only reflects User B's tasks and scheduled blocks.

---

## F. AI Testing

1. **Without `GEMINI_API_KEY`:** Confirm the AI card displays the unavailable notice and disables **Generate Insights**, while all factual KPIs and charts work normally.
2. **With valid `GEMINI_API_KEY`:**
   - On an empty account (< 2 tasks & < 2 scheduled tasks), click **Generate Insights** → confirm `insufficientData` message appears without wasting a Gemini call.
   - With ≥ 2 tasks (ideally a mix of completed, late/overdue, and pending), click **Generate Insights** → confirm summary, positive patterns, watch areas, bottlenecks, deadline observations, recommendations, and next-period focus reference **only** your real numbers.
3. **Invalid API key:** Temporarily set `GEMINI_API_KEY=invalid`, restart backend, click **Generate Insights** → confirm a clean error alert appears inside the AI card without breaking charts or KPIs above.

---

## G. UI & Theme Testing

- Toggle **Dark Mode** (`#101322` / `#1D233A`) ↔ **Light Mode** (`#F5F7FC` / `#FFFFFF`) on `/insights`. Confirm chart bars, axis ticks, gridlines, tooltips, empty states, and AI cards stay readable with no flickering.
- Resize across **Desktop** (`1440×900`), **Tablet** (`768×1024`), and **Mobile** (`390×844`) — confirm KPI cards wrap (`6 → 3 → 2` columns), charts resize cleanly, filter bar wraps cleanly, and there is zero horizontal overflow.
- Confirm loading spinner appears on initial load and error-retry UI works if the backend is stopped.

---

## H. Regression Testing

Confirm these existing flows still work unchanged:
- **Authentication:** `/login`, `/register`, session refresh, `/profile` edit, and logout.
- **Overview Dashboard (`/`):** KPIs, Weekly Activity chart, Today's Schedule, Upcoming Deadlines, and Quick Add modal.
- **Smart Tasks (`/tasks`):** CRUD, filters, List/Kanban, subtasks, and optional Gemini AI suggestions.
- **Smart Planner (`/planner`):** Day/Week views, scheduling tasks, time blocks, preferences, conflict detection, and Gemini proposals.

---

## I. Troubleshooting

- **`401 Authentication required`:** Sign in again or verify cookies are sent with `credentials: 'include'` and `CLIENT_URL` matches `http://localhost:5173`.
- **AI card shows `unavailable`:** Verify `GEMINI_API_KEY` is in `backend/.env` or workspace root `.env` (never `frontend/.env`), then restart the backend.
- **MongoDB connection failure:** Verify your outbound IP is whitelisted in MongoDB Atlas Network Access.
- **Charts appear blank on `Today`:** Confirm at least one task is due today, completed today, or created today with no due date.
- **Focus & Time Analysis always empty:** Expected until a future update persists real `FocusSession` logs from the focus timer to MongoDB.
