# Design Guidelines: Life Vision & Goals Manager

## Design Approach

**System Selection:** Hybrid approach drawing from Linear's clean interface hierarchy + Notion's flexible content blocks + Asana's task management patterns

**Design Philosophy:** Information clarity with visual richness. Enable users to create meaning through color and icons while maintaining a structured, scannable interface that supports focus and progress tracking.

---

## Typography System

**Font Stack:** Inter (primary), SF Mono (data/metrics)

**Hierarchy:**
- Vision Headlines: text-4xl font-bold (main vision statements)
- Goal Titles: text-2xl font-semibold 
- Task Items: text-base font-medium
- Metadata/Labels: text-sm font-normal
- Metrics/Stats: text-lg font-semibold (habit percentages, progress)

---

## Layout & Spacing

**Spacing Units:** Tailwind units of 2, 4, 6, 8, 12, 16 (p-2, m-4, gap-6, etc.)

**Primary Layout:**
- Left Sidebar (280px fixed): Navigation between Vision/Goals/Habits/Calendar views
- Main Content Area: Flexible, max-w-7xl with px-8 py-6
- Right Panel (320px toggleable): Context panel for details, editing, analytics

**Vertical Rhythm:** 
- Section spacing: mb-8 between major sections
- Card spacing: gap-4 for card grids
- List items: py-3 for comfortable scanning

---

## Core Components

### Navigation & Structure
**Sidebar Navigation:**
- Icon + label pattern for main sections
- Active state: background highlight (bg-opacity-10), left border accent
- Nested navigation for Life Vision categories with indent (pl-6)

**Breadcrumbs:** Show hierarchy (Vision > Goal > Task) with clickable path

### Life Vision Display
**Vision Board Cards:**
- Large cards (min-h-64) in 2-column grid (grid-cols-1 lg:grid-cols-2)
- Each card: Title, description, timeline badge, goal count indicator
- User-selected color accent on left border (border-l-4)
- Icon placement: top-left corner (w-12 h-12)

### Goals Management
**Goal Cards:**
- Compact cards in 3-column grid (grid-cols-1 md:grid-cols-2 lg:grid-cols-3)
- Progress bar (h-2 rounded-full) showing task completion
- Connected vision indicator (small badge)
- Time period chip (e.g., "Q1 2024")

**View Modes:**
- List View: Full-width rows with expandable task details
- Calendar View: Monthly grid with color-coded goal blocks
- Gantt View: Horizontal timeline with bars (different heights for goals vs tasks)

### Task Items
**Task List:**
- Checkbox + title + optional icon pattern
- Metadata row: Due date, goal connection badge, priority indicator
- Nested structure: parent tasks with indented subtasks (ml-8)
- Hover state reveals quick actions (edit, delete, move)

### Habit Tracking
**Habit Cards:**
- Grid layout (grid-cols-1 md:grid-cols-2 lg:grid-cols-3)
- Current streak prominently displayed (text-3xl)
- 7-day mini-calendar showing recent completion
- Progress ring for percentage-based habits (e.g., 15/30 min = 50%)
- Binary habits: simple checkmark/empty circle pattern

**Habit Detail View:**
- 30-day heatmap grid (similar to GitHub contributions)
- Stats summary: Current streak, longest streak, completion rate
- Quick log section at top for today's entry

### Calendar Integration
**Monthly Calendar:**
- Standard grid with goals/tasks as colored blocks
- Multi-day items span cells
- Click to expand daily detail panel
- Color coding matches user-assigned goal colors

**Gantt Chart:**
- Horizontal scrollable timeline
- Swimlanes for different visions/goals
- Dependency lines connecting related items (subtle, dashed)
- Today indicator (vertical line)

---

## Component Patterns

**Cards:** Rounded corners (rounded-lg), subtle shadow (shadow-sm), padding (p-6), hover lift effect (hover:shadow-md transition)

**Buttons:**
- Primary actions: Solid background, px-6 py-2.5, rounded-md
- Secondary: Border with transparent bg
- Icon buttons: Square (w-10 h-10), centered icon

**Input Fields:**
- Text inputs: Full-width, border, rounded-md, px-4 py-2.5
- Color picker: Inline swatch selector (w-8 h-8 rounded-full)
- Icon picker: Modal with searchable grid of icons

**Modal Dialogs:**
- Centered overlay with backdrop (backdrop-blur-sm)
- Content container: max-w-2xl, rounded-xl, p-8
- Header with close button (top-right)

**Progress Indicators:**
- Linear bars: Full-width, rounded-full, height varies by context
- Circular progress: For habit percentages, 80x80px
- Percentage text: Overlaid or adjacent to visual

---

## Data Visualization

**Progress Metrics:**
- Dashboard summary cards showing completion percentages
- Trend lines for habit consistency (simple line charts)
- Goal completion funnels (Vision → Goals → Tasks)

**Color Usage (User-Controlled):**
- Users assign colors to visions/goals
- System provides default palette of 12 vibrant options
- Colors cascade: Vision color influences connected goal/task badges

---

## Responsive Behavior

**Desktop (lg+):** Three-column layout with sidebar + main + detail panel
**Tablet (md):** Two-column, detail panel as overlay
**Mobile:** Single column, hamburger navigation, bottom tab bar for quick view switching

**Critical Mobile Adaptations:**
- Gantt view switches to vertical timeline
- Calendar defaults to weekly view
- Card grids collapse to single column
- Sidebar becomes full-screen overlay

---

## Key Interactions

- Drag-and-drop: Reorder tasks, move between goals
- Inline editing: Click title/description to edit in place
- Quick add: Floating action button (bottom-right) for rapid task creation
- Batch operations: Multi-select with checkbox mode toggle