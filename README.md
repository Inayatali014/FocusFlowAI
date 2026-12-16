# FocusFlow AI

**Work smarter. Focus deeper. Achieve more.**

FocusFlow AI is an AI-powered productivity SaaS frontend built with React, Vite, Tailwind CSS, React Router, Lucide React, and Recharts. It combines task prioritization, intelligent time-blocking, weekly focus telemetry, and AI-guided next-step recommendations in a polished dark-mode workspace.

## Current Scope

- **Overview Dashboard (`/`)** — Fully implemented and interactive:
  - Personalized **Welcome Banner** with live date, deep-work capacity, and quick jump to next task
  - **5 Dynamic Productivity KPI Cards**: Total Tasks, Completed Tasks, Pending Tasks, Focus Hours, and Productivity Score
  - **Weekly Productivity Chart** (`Recharts`) supporting both *Focus Hours (Deep Focus vs. Meetings)* and *Task Trends (Completed vs. Planned)*
  - **Today's Schedule** with time blocks, priorities, progress bars, and click-to-complete toggling
  - **Upcoming Deadlines** with interactive completion checkboxes, risk badges, and status filters
  - **What Should I Do Now?** mock AI recommendation engine with a live focus sprint timer
  - **AI Recommendations** with one-click *Apply focus block* scheduling and dismiss/restore controls
  - **Shared App Shell**: Collapsible/mobile-responsive Sidebar, Topbar search (`⌘K`), Notifications dropdown, Profile dropdown, and Quick Add Task modal
- **Remaining 5 Modules** (`/tasks`, `/planner`, `/insights`, `/coach`, `/workload`) — Navigable architecture and purpose-built placeholder views ready for Phase 2+.

## Tech Stack

- React 19 + Vite 8
- Tailwind CSS v4 (`@tailwindcss/vite`)
- React Router v7 (`react-router-dom`)
- Lucide React (`lucide-react`)
- Recharts (`recharts`)

## Project Structure

```text
FocusFlow/
├── frontend/          # React + Vite frontend application
├── backend/           # Placeholder for future API & AI services
├── docs/              # Architecture, database blueprint, roadmap
├── design/            # Design system tokens & visual notes
├── AI_CONTEXT.md      # Context guide for AI-assisted development
└── README.md
```

## Getting Started

```bash
cd frontend
npm install
npm run dev
```

### Build for Production

```bash
cd frontend
npm run build
npm run preview
```

## Documentation

- [Architecture Guide](docs/architecture.md)
- [Database Design Blueprint](docs/database-design.md)
- [Development Roadmap](docs/development-roadmap.md)
- [AI Context Guide](AI_CONTEXT.md)
