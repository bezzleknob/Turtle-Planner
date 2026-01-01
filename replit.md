# Turtle Planner

A comprehensive life vision, goals, tasks, and habits management application with visual customization and multiple viewing modes. Slow and steady wins the race!

## Overview

This application helps users build and track their future through:
- **Life Visions**: 1-3 year future goals with color and icon customization
- **Goals**: Connected to Life Visions, broken into shorter periods (quarterly, monthly)
- **Tasks**: Connected to Goals, trackable with priorities and due dates
- **Habits**: Daily tracking with binary (yes/no) or quantitative (percentage-based) success metrics
- **Multiple Views**: Calendar view, Gantt/Timeline view, and standalone views

## Architecture

### Frontend (React + TypeScript)
- **Framework**: Vite + React 18
- **Routing**: Wouter
- **State Management**: TanStack Query (React Query)
- **UI Components**: Shadcn/ui + Radix UI
- **Styling**: Tailwind CSS with dark mode support

### Backend (Node.js + Express)
- **Server**: Express.js
- **Storage**: In-memory storage (MemStorage)
- **Validation**: Zod schemas from drizzle-zod

### Key Files
- `shared/schema.ts` - Data models and TypeScript interfaces
- `server/storage.ts` - Storage interface and implementation
- `server/routes.ts` - REST API endpoints
- `client/src/App.tsx` - Main app with routing and layout

## Data Models

### LifeVision
- Long-term vision (1-3 years)
- Customizable color and icon
- Start and end dates (horizonStart, horizonEnd)

### Goal
- Connected to a LifeVision (visionId)
- Cadence: annual, quarterly, monthly, or custom
- Status: not_started, in_progress, completed, on_hold

### Task
- Connected to a Goal (goalId)
- Priority: low, medium, high, urgent
- Status: todo, in_progress, completed, cancelled

### Habit
- Binary (yes/no) or quantitative (percentage-based)
- Target value for quantitative habits
- Optional connection to Vision or Goal

### HabitLog
- Daily tracking records
- Value field for progress tracking

## API Endpoints

### Visions
- `GET /api/visions` - List all visions
- `GET /api/visions/:id` - Get single vision
- `POST /api/visions` - Create vision
- `PATCH /api/visions/:id` - Update vision
- `DELETE /api/visions/:id` - Delete vision

### Goals
- `GET /api/goals` - List all goals
- `GET /api/goals/:id` - Get single goal
- `POST /api/goals` - Create goal
- `PATCH /api/goals/:id` - Update goal
- `DELETE /api/goals/:id` - Delete goal

### Tasks
- `GET /api/tasks` - List all tasks
- `GET /api/tasks/:id` - Get single task
- `POST /api/tasks` - Create task
- `PATCH /api/tasks/:id` - Update task
- `DELETE /api/tasks/:id` - Delete task

### Habits
- `GET /api/habits` - List all habits
- `GET /api/habits/:id` - Get single habit
- `POST /api/habits` - Create habit
- `PATCH /api/habits/:id` - Update habit
- `DELETE /api/habits/:id` - Delete habit

### Habit Logs
- `GET /api/habit-logs` - List all habit logs
- `POST /api/habit-logs` - Create habit log
- `PATCH /api/habit-logs/:id` - Update habit log
- `DELETE /api/habit-logs/:id` - Delete habit log

## Features

### Visual Customization
- 12 color options for visions, goals, and habits
- 30 icon options from Lucide icons
- Colors cascade from visions to goals

### Views
1. **Vision Board**: Card-based overview of life visions with progress indicators
2. **Goals**: Grid/list view with filtering by vision and status
3. **Tasks**: Collapsible task lists grouped by goal
4. **Habits**: Card-based habit tracker with streaks and heatmaps
5. **Calendar**: Monthly view showing goals, tasks, and habit completions
6. **Timeline**: Gantt-style horizontal timeline with zoom levels

### Habit Tracking
- **Binary habits**: Simple yes/no tracking (e.g., "No sugar today")
- **Quantitative habits**: Percentage-based tracking (e.g., "30 min workout" where 15 min = 50%)
- Streak tracking (current and longest)
- 30-day heatmap visualization
- Completion rate statistics

## Development

The application uses in-memory storage for simplicity. Data persists within a session but resets on server restart.

### Running the App
```bash
npm run dev
```

Server runs on port 5000 with both frontend and backend.
