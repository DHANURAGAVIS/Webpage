# TaskFlow

A high-craft, modern SaaS productivity and Kanban workspace built with **React**, **TypeScript**, **Vite**, **Tailwind CSS v4**, **Lucide Icons**, and **@dnd-kit**.

## Features

- **Kanban Board** — Smooth pointer and keyboard drag-and-drop across columns (`Backlog`, `Todo`, `In Progress`, `In Review`, `Done`), inline quick-add composers, column collapse, WIP limit indicators, and undoable moves.
- **Multiple Views** — Switch seamlessly between **Overview** (metrics, pipeline distribution, priority mix, workload, deadlines, activity), **Board**, **List** (dense table with inline edits & bulk actions), **Calendar** (interactive month grid + day agenda), **Inbox** (notifications triage), and **Settings**.
- **Task Detail Drawer** — Edit titles, descriptions, status, priority, assignee, project, due date, story point estimate, labels, interactive subtasks checklist, and live comments thread.
- **Command Palette (`⌘K` / `Ctrl+K`)** — Instant search across tasks, projects, views, and quick actions with full keyboard navigation.
- **Dual Theme System** — Carefully tuned **Light**, **Dark**, and **System** themes with hairline borders, tabular numerals, and `Inter` + `JetBrains Mono` typography.
- **Responsive Design** — Collapsible desktop sidebar and slide-over mobile drawer, horizontally scrollable board columns, and mobile-friendly modals.
- **Local Persistence & Backups** — Everything auto-saves to `localStorage` with JSON export/import and demo data reset inside Settings.

## Keyboard Shortcuts

| Key | Action |
| --- | --- |
| `⌘K` / `Ctrl+K` | Open command palette |
| `C` | Create new task |
| `1` – `5` | Switch between Overview, Board, List, Calendar, Inbox |
| `?` | Show shortcuts modal |
| `Esc` | Close active modal or drawer |

## Development

```bash
npm install
npm run dev
npm run build
```

