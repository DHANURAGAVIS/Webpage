import { CheckCheck, Keyboard, Menu, Plus, Search, X } from 'lucide-react';
import { useTaskFlow } from '../../context/TaskFlowContext';
import { ViewId } from '../../types';

const VIEW_TITLES: Record<ViewId, { label: string; subtitle: string }> = {
  overview: { label: 'Dashboard', subtitle: 'Interactive study studio, streaks, and planner' },
  board: { label: 'Board', subtitle: 'Drag tasks across stages' },
  list: { label: 'List', subtitle: 'Compact tabular task management' },
  calendar: { label: 'Calendar', subtitle: 'Schedule and upcoming deadlines' },
  inbox: { label: 'Inbox', subtitle: 'Mentions, updates, and triage' },
  settings: { label: 'Settings', subtitle: 'Appearance, team, and data' },
};

export function TopBar() {
  const {
    state,
    activeView,
    filters,
    setFilters,
    openCreateTask,
    setCommandPaletteOpen,
    setShortcutsModalOpen,
    setMobileSidebarOpen,
    markAllInboxRead,
    unreadInboxCount,
  } = useTaskFlow();

  const meta = VIEW_TITLES[activeView];
  const activeProject = filters.projectId
    ? state.projects.find((p) => p.id === filters.projectId)
    : null;

  return (
    <header className="flex h-12 shrink-0 items-center justify-between gap-3 border-b border-[var(--border)] bg-[var(--bg-app)]/95 px-3 sm:px-4 backdrop-blur-sm">
      {/* Left: mobile menu + breadcrumb title */}
      <div className="flex min-w-0 items-center gap-2.5">
        <button
          type="button"
          onClick={() => setMobileSidebarOpen(true)}
          aria-label="Open navigation"
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] md:hidden transition-colors"
        >
          <Menu className="h-4 w-4" />
        </button>

        <div className="flex min-w-0 items-center gap-2">
          <h1 className="text-[14px] font-semibold tracking-[-0.015em] text-[var(--text-primary)] whitespace-nowrap">
            {meta.label}
          </h1>

          {activeProject && (activeView === 'board' || activeView === 'list' || activeView === 'calendar') && (
            <>
              <span className="text-[var(--text-muted)] text-[13px]">/</span>
              <span className="inline-flex min-w-0 items-center gap-1.5 rounded-md border border-[var(--border)] bg-[var(--bg-surface)] px-2 py-0.5 text-[12px] font-medium text-[var(--text-primary)]">
                <span
                  style={{ backgroundColor: activeProject.color }}
                  className="h-1.5 w-1.5 rounded-full shrink-0"
                />
                <span className="truncate max-w-[140px]">{activeProject.name}</span>
                <button
                  type="button"
                  onClick={() => setFilters((prev) => ({ ...prev, projectId: null }))}
                  aria-label="Clear project filter"
                  className="ml-0.5 rounded text-[var(--text-tertiary)] hover:text-[var(--text-primary)] transition-colors"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            </>
          )}

          {activeView !== 'overview' && (
            <span className="hidden lg:inline-block truncate text-[12px] text-[var(--text-tertiary)] ml-1">
              · {meta.subtitle}
            </span>
          )}
        </div>
      </div>

      {/* Right: compact utility controls + primary CTA */}
      <div className="flex shrink-0 items-center gap-1.5">
        <button
          type="button"
          onClick={() => setCommandPaletteOpen(true)}
          aria-label="Open command palette"
          title="Command palette (⌘K)"
          className="inline-flex md:hidden h-7 w-7 items-center justify-center rounded-md border border-[var(--border)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] transition-colors"
        >
          <Search className="h-3.5 w-3.5" />
        </button>

        {activeView === 'inbox' && unreadInboxCount > 0 && (
          <button
            type="button"
            onClick={markAllInboxRead}
            className="inline-flex h-7 items-center gap-1.5 rounded-md border border-[var(--border)] bg-[var(--bg-surface)] px-2.5 text-[12px] font-medium text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] transition-colors"
          >
            <CheckCheck className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Mark all read</span>
          </button>
        )}

        <button
          type="button"
          onClick={() => setShortcutsModalOpen(true)}
          aria-label="Keyboard shortcuts"
          title="Keyboard shortcuts (?)"
          className="hidden sm:inline-flex h-7 w-7 items-center justify-center rounded-md text-[var(--text-tertiary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] transition-colors"
        >
          <Keyboard className="h-3.5 w-3.5" />
        </button>

        <button
          type="button"
          onClick={() => openCreateTask(filters.projectId ? { projectId: filters.projectId } : {})}
          className="inline-flex h-7 items-center gap-1.5 rounded-md bg-[var(--accent)] px-2.5 text-[12px] font-medium text-white shadow-[var(--shadow-xs)] hover:bg-[var(--accent-hover)] transition-colors cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5 stroke-[2.2]" />
          <span className="hidden sm:inline">New task</span>
          <kbd className="hidden lg:inline-block ml-0.5 rounded-[3px] bg-white/18 px-1 py-[0.5px] font-mono-id text-[9.5px] font-medium text-white/90">
            C
          </kbd>
        </button>
      </div>
    </header>
  );
}

