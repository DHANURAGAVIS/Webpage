# TaskFlow

A calm, interactive **Student Productivity & Kanban Workspace** built with **React 19**, **TypeScript**, **Vite 6**, **Tailwind CSS v4**, **Lucide Icons**, and **`@dnd-kit`**.

- **Live Demo (GitHub Pages):** https://dhanuragavis.github.io/Webpage/ *(enable Settings → Pages → Source: GitHub Actions)*
- **Source Code:** https://github.com/DHANURAGAVIS/Webpage

## Key Features

- **Decluttered 3-Tab Student Dashboard (Default Landing View)**
  - **Today:** Clean task checklist (`Due soon` / `All open`), inline quick-add, 1-click completion circles with Undo toasts, and a calm **Focus Timer Studio** (`Focus 25m` / `Deep Work 50m` / `Break 5m`, task picker, `+5 min`, daily goal dots, and optional Web Audio API ambient brown noise + completion chime).
  - **Study Progress:** Energy-aware **Up Next** task recommendation (`High focus` / `Steady` / `Light review`), interactive **12-week study consistency heatmap** with hover tooltips and streak tracking, and **Course/Project mastery rings**.
  - **Planner & Notes:** Interactive **7-day planner strip** (filter & schedule directly onto any date) and auto-saving **Study scratchpad** with 1-click note-to-task conversion.
- **Full Task Management Suite**
  - **Kanban Board (`@dnd-kit`):** Smooth pointer (`distance: 5` to prevent accidental drags on click) and keyboard drag-and-drop across `Backlog`, `Todo`, `In Progress`, `In Review`, and `Done`, tilted `DragOverlay`, WIP limit badges, collapsible columns, inline quick-add composers, and multi-facet filtering/sorting.
  - **List View:** Dense sortable table with inline status/priority/assignee dropdowns and floating bulk action bar.
  - **Calendar View:** Interactive monthly grid with day agenda side panel and click-to-schedule.
  - **Inbox & Task Detail Drawer:** Notification triage, editable properties, interactive subtasks checklist, story points, labels, and comments thread.
  - **Command Palette (`⌘K` / `Ctrl+K`) & Settings:** Full keyboard navigation, **White / Dark / System** themes, comfortable/compact card density, team invites, JSON export/import backup, and demo data reset.

## Architecture Overview

```text
src/
├── context/TaskFlowContext.tsx   # Centralized state, CRUD, undo toasts, shortcuts & localStorage sync
├── data/seed.ts                  # Realistic initial workspace, projects, tasks & inbox seed
├── types.ts                      # Strict TypeScript domain models
├── utils/
│   ├── constants.ts              # Status/priority/tag metadata & color tokens
│   ├── dates.ts                  # Local-date parsing, overdue/due-soon & calendar grid helpers
│   ├── filterTasks.ts            # Pure multi-facet filtering & sorting pipeline
│   ├── focusAudio.ts             # Web Audio API brown-noise ambience & gentle completion chime
│   └── studentStorage.ts         # Persistent focus history, streaks, energy & scratchpad store
└── components/
    ├── board/                    # BoardView, KanbanColumn, KanbanCard (@dnd-kit)
    ├── dashboard/                # FocusTimerWidget, StudyHeatmapWidget, SmartWidgets, SmartPickAndNotes
    ├── layout/                   # Sidebar, TopBar, FilterBar
    ├── modals/                   # TaskDetailDrawer, CreateTaskModal, CreateProjectModal, CommandPalette, ShortcutsModal
    ├── ui/                       # Dropdown, Glyphs, Avatar, TagPill, ToastContainer
    └── views/                    # OverviewView, ListView, CalendarView, InboxView, SettingsView
```

## Keyboard Shortcuts

| Key | Action |
| --- | --- |
| `⌘K` / `Ctrl+K` | Open command palette |
| `C` | Create new task |
| `1` – `5` | Switch between Dashboard, Board, List, Calendar, Inbox |
| `?` | Show shortcuts modal |
| `Esc` | Close active modal or drawer |

## Accessibility & Resilience

- **Pure white light theme by default** with high-contrast charcoal text (`#111827`), hairline `1px` borders, and full **Dark / System** mode support (no-flash boot script in `index.html`).
- **`prefers-reduced-motion: reduce`** support disables non-essential animations and transitions automatically.
- Graceful `localStorage` parsing with schema guards, empty-state guidance, and Undo toasts on status moves and deletions.

## Local Development

```bash
npm install
npm run dev      # Start Vite dev server
npm run build    # Type-check with tsc -b and build dist/
npm run preview  # Preview production build locally
```

## Disclosure

Built as a clean-room front-end product engineering project using React, TypeScript, Vite, Tailwind CSS, and `@dnd-kit`. AI coding assistance was used during architecture scaffolding, UI iteration, and debugging, with all modules reviewed, built, and verified locally.
