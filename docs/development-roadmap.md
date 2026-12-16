# FocusFlow AI — Development Roadmap

## Phase 1: Frontend Foundation & Overview Dashboard (Completed)
- Establish repository structure, Tailwind v4 dark-mode design tokens, and shared `AppLayout`.
- Implement all 6 module routes with persistent Sidebar and Topbar navigation.
- Build complete interactive Overview Dashboard:
  - Personalized Welcome Banner & quick jump to next task
  - Dynamic 5-card KPI grid (Total, Completed, Pending, Focus Hours, Productivity Score)
  - Weekly Productivity Chart (`Recharts`) with Focus Hours & Task Trends modes
  - Today's Schedule with interactive block completion
  - Upcoming Deadlines with live task completion toggling and filtering
  - AI Recommendations with Apply/Dismiss actions
  - "What Should I Do Now?" recommendation engine + live Focus Session timer
  - Quick-Add Task Modal, Search popover (`⌘K`), Notification & Profile dropdowns

## Phase 2: Smart Task Management & Smart Planner
- Full `/tasks` module with Kanban, priority matrix, subtask breakdown, and bulk actions.
- Full `/planner` module with drag-and-drop time-blocking and conflict detection.

## Phase 3: Productivity Intelligence, AI Coach & Workload Intelligence
- `/insights`: 30/90-day focus heatmaps, context-switch diagnostics, estimation accuracy.
- `/coach`: Conversational daily planning check-ins and habit coaching.
- `/workload`: Capacity vs. commitment forecasting and burnout risk alerts.

## Phase 4: Backend API, Auth & Calendar Sync
- Implement REST API & PostgreSQL persistence (`backend/`, `docs/database-design.md`).
- OAuth integration for Google Calendar / Outlook and real AI inference pipeline.
