# FocusFlow AI — AI Context & Engineering Guide

## Project Summary
**FocusFlow AI** (*Work smarter. Focus deeper. Achieve more.*) is an AI-powered productivity SaaS web application. This repository currently implements **Phase 1: Frontend Foundation & Complete Overview Dashboard**, with navigable placeholder pages for the remaining five modules.

## Tech Stack
- **Framework:** React 19 + Vite 8 (JavaScript, functional components & hooks)
- **Styling:** Tailwind CSS v4 (`@tailwindcss/vite`) with custom theme variables in `frontend/src/index.css`
- **Routing:** `react-router-dom` v7
- **Icons:** `lucide-react`
- **Charts:** `recharts` v3

## Directory Conventions
- `frontend/src/components/ui/`: Generic styled UI primitives (`Card`, `Modal`, `ProgressBar`).
- `frontend/src/components/common/`: Domain-agnostic/shared badges & placeholders (`BrandLogo`, `PriorityBadge`, `StatusBadge`, `EmptyState`, `ComingSoonPage`).
- `frontend/src/components/layout/`: Persistent shell chrome (`Sidebar`, `Topbar`, `QuickAddTaskModal`, `NotificationsDropdown`, `ProfileDropdown`, `ToastBanner`).
- `frontend/src/components/dashboard/`: Overview Dashboard widgets (`WelcomeBanner`, `StatsGrid`, `WeeklyProductivityChart`, `TodaysSchedule`, `UpcomingDeadlines`, `AiRecommendations`, `NextTaskCard`).
- `frontend/src/context/FocusFlowContext.jsx`: Central reactive state store for tasks, schedule, recommendations, notifications, search, and active focus timer.
- `frontend/src/data/`: Mock datasets and module navigation config.
- `frontend/src/utils/`: Pure helpers for dates, KPI calculations, and mock AI next-task scoring.

## Design Tokens
- Main BG: `#101322` | Secondary BG: `#191E32` | Card BG: `#1D233A`
- Primary Accent: `#795BFF` | Secondary Accent: `#37B9E9`
- Success: `#27C990` | Warning: `#F5A442` | Danger: `#F16B78`
- Primary Text: `#F5F6FC` | Secondary Text: `#9BA4BE` | Border: `#303750`

## Implementation Status
- **Overview Dashboard (`/`)**: Complete and interactive (live KPIs, Recharts weekly analytics, schedule toggling, deadline filtering/toggling, AI recommendation application, live focus timer, quick-add modal, search, notifications, profile menu).
- **Smart Tasks (`/tasks`), Smart Planner (`/planner`), Productivity Insights (`/insights`), AI Productivity Coach (`/coach`), Workload Intelligence (`/workload`)**: Scaffolded with shared layout and `ComingSoonPage` purpose/roadmap cards.
- **Backend (`backend/`)**: Placeholder only; no server or database configured yet.

## Rules for Future Sessions
1. Keep mock/API data separate from presentational components.
2. Preserve existing design tokens and responsive layout patterns (`AppLayout`).
3. Never commit `.env` files, secrets, or API keys.
