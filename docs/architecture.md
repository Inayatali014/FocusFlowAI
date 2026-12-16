# FocusFlow AI — Frontend Architecture

## 1. Architectural Principles

FocusFlow AI is structured as a modular, feature-oriented React single-page application designed for clean separation of concerns:

- **UI Primitives (`src/components/ui/`)**: Stateless, design-token-aligned surfaces (`Card`, `Modal`, `ProgressBar`).
- **Common Components (`src/components/common/`)**: Reusable domain indicators (`BrandLogo`, `PriorityBadge`, `StatusBadge`, `EmptyState`, `ComingSoonPage`).
- **Layout Chrome (`src/components/layout/` & `src/layouts/`)**: Persistent `AppLayout` combining the collapsible `Sidebar`, `Topbar` (search, notifications, profile, quick add), `QuickAddTaskModal`, and `ToastBanner`.
- **Feature Modules (`src/pages/` & `src/components/dashboard/`)**: Page-level containers compose focused section widgets (`WelcomeBanner`, `StatsGrid`, `WeeklyProductivityChart`, `TodaysSchedule`, `NextTaskCard`, `AiRecommendations`, `UpcomingDeadlines`).
- **State & Business Logic (`src/context/`, `src/utils/`, `src/hooks/`)**:
  - `FocusFlowContext.jsx` manages client-side application state (tasks, schedule blocks, weekly metrics, AI recommendations, notifications, search query, and live focus session timer).
  - `recommendationEngine.js`, `taskMetrics.js`, and `dateUtils.js` encapsulate deterministic scoring, metric aggregation, and date formatting outside React components.
- **Mock Data (`src/data/`)**: Isolated static seeds (`mockDashboardData.js`, `navigationConfig.js`) ready to be swapped for API clients in future phases.

## 2. Routing Architecture

React Router (`BrowserRouter`) mounts all six primary modules inside `AppLayout`:

- `/` — Overview Dashboard (fully implemented)
- `/tasks` — Smart Task Management (placeholder)
- `/planner` — Smart Planner (placeholder)
- `/insights` — Productivity Intelligence (placeholder)
- `/coach` — AI Productivity Coach (placeholder)
- `/workload` — Workload Intelligence (placeholder)

Unknown routes redirect cleanly to `/`.

## 3. Extension Strategy for Full-Stack Integration

1. Introduce an `src/services/apiClient.js` layer using `fetch` or `axios` when the backend becomes available.
2. Replace `INITIAL_*` seeds inside `FocusFlowContext.jsx` with async loaders and optimistic mutations.
3. Swap `getNextTaskRecommendation` in `recommendationEngine.js` with a backend AI inference endpoint while preserving the component contract.
