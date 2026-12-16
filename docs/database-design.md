# FocusFlow AI — Database Design Blueprint (Future Backend)

This document outlines the planned relational schema (PostgreSQL recommended) to support FocusFlow AI when moving from client-side mock state to persistent full-stack storage.

## Core Entities

### 1. `users`
- `id` (UUID, PK)
- `email` (VARCHAR, UNIQUE, NOT NULL)
- `full_name` (VARCHAR, NOT NULL)
- `role_title` (VARCHAR)
- `daily_focus_goal_minutes` (INTEGER, DEFAULT 300)
- `peak_window_start` (TIME, DEFAULT `'09:00'`)
- `peak_window_end` (TIME, DEFAULT `'11:30'`)
- `created_at` (TIMESTAMPTZ)

### 2. `tasks`
- `id` (UUID, PK)
- `user_id` (UUID, FK → `users.id`)
- `title` (VARCHAR, NOT NULL)
- `description` (TEXT)
- `priority` (ENUM: `'High'`, `'Medium'`, `'Low'`)
- `category` (VARCHAR)
- `estimated_minutes` (INTEGER, DEFAULT 45)
- `due_at` (TIMESTAMPTZ)
- `completed` (BOOLEAN, DEFAULT FALSE)
- `completed_at` (TIMESTAMPTZ)
- `deep_work` (BOOLEAN, DEFAULT TRUE)
- `created_at` (TIMESTAMPTZ)

### 3. `schedule_blocks`
- `id` (UUID, PK)
- `user_id` (UUID, FK → `users.id`)
- `task_id` (UUID, FK → `tasks.id`, NULLABLE)
- `title` (VARCHAR, NOT NULL)
- `block_type` (ENUM: `'Deep Focus'`, `'Meeting'`, `'AI Block'`, `'Shallow Work'`)
- `status` (ENUM: `'Active'`, `'Upcoming'`, `'AI Block'`, `'Completed'`)
- `starts_at` (TIMESTAMPTZ, NOT NULL)
- `ends_at` (TIMESTAMPTZ, NOT NULL)
- `progress_percent` (SMALLINT, DEFAULT 0)

### 4. `focus_sessions`
- `id` (UUID, PK)
- `user_id` (UUID, FK → `users.id`)
- `task_id` (UUID, FK → `tasks.id`, NULLABLE)
- `planned_seconds` (INTEGER)
- `elapsed_seconds` (INTEGER)
- `started_at` (TIMESTAMPTZ)
- `ended_at` (TIMESTAMPTZ)

### 5. `ai_recommendations`
- `id` (UUID, PK)
- `user_id` (UUID, FK → `users.id`)
- `title` (VARCHAR, NOT NULL)
- `rationale` (TEXT, NOT NULL)
- `impact_label` (VARCHAR)
- `status` (ENUM: `'Active'`, `'Applied'`, `'Dismissed'`)
- `created_at` (TIMESTAMPTZ)

### 6. `notifications`
- `id` (UUID, PK)
- `user_id` (UUID, FK → `users.id`)
- `title` (VARCHAR, NOT NULL)
- `message` (TEXT)
- `type` (ENUM: `'warning'`, `'ai'`, `'success'`)
- `unread` (BOOLEAN, DEFAULT TRUE)
- `created_at` (TIMESTAMPTZ)
