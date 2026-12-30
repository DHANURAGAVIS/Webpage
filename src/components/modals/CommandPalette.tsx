import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Calendar,
  FolderPlus,
  Inbox,
  Kanban,
  Keyboard,
  LayoutDashboard,
  ListChecks,
  Moon,
  Plus,
  Search,
  Settings,
  Sun,
} from 'lucide-react';
import { useTaskFlow } from '../../context/TaskFlowContext';
import { StatusGlyph } from '../ui/Glyphs';

interface CommandEntry {
  id: string;
  group: string;
  label: string;
  subtitle?: string;
  icon: React.ReactNode;
  shortcut?: string;
  action: () => void;
}

export function CommandPalette() {
  const {
    state,
    commandPaletteOpen,
    setCommandPaletteOpen,
    setActiveView,
    setFilters,
    setSelectedTaskId,
    openCreateTask,
    setCreateProjectModalOpen,
    setShortcutsModalOpen,
    toggleTheme,
    resolvedTheme,
  } = useTaskFlow();

  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (commandPaletteOpen) {
      setQuery('');
      setActiveIndex(0);
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [commandPaletteOpen]);

  const commands = useMemo<CommandEntry[]>(() => {
    const q = query.trim().toLowerCase();
    const list: CommandEntry[] = [
      {
        id: 'act-new-task',
        group: 'Actions',
        label: 'Create new task',
        icon: <Plus className="h-4 w-4 text-[var(--accent)]" />,
        shortcut: 'C',
        action: () => openCreateTask(),
      },
      {
        id: 'act-new-project',
        group: 'Actions',
        label: 'Create new project',
        icon: <FolderPlus className="h-4 w-4 text-[var(--text-tertiary)]" />,
        action: () => setCreateProjectModalOpen(true),
      },
      {
        id: 'act-theme',
        group: 'Actions',
        label: `Switch to ${resolvedTheme === 'dark' ? 'light' : 'dark'} theme`,
        icon: resolvedTheme === 'dark' ? <Sun className="h-4 w-4 text-[var(--warning)]" /> : <Moon className="h-4 w-4 text-[var(--accent)]" />,
        action: toggleTheme,
      },
      {
        id: 'act-shortcuts',
        group: 'Actions',
        label: 'View keyboard shortcuts',
        icon: <Keyboard className="h-4 w-4 text-[var(--text-tertiary)]" />,
        shortcut: '?',
        action: () => setShortcutsModalOpen(true),
      },
      {
        id: 'nav-overview',
        group: 'Navigation',
        label: 'Go to Dashboard',
        icon: <LayoutDashboard className="h-4 w-4 text-[var(--text-tertiary)]" />,
        shortcut: '1',
        action: () => setActiveView('overview'),
      },
      {
        id: 'nav-board',
        group: 'Navigation',
        label: 'Go to Board',
        icon: <Kanban className="h-4 w-4 text-[var(--text-tertiary)]" />,
        shortcut: '2',
        action: () => setActiveView('board'),
      },
      {
        id: 'nav-list',
        group: 'Navigation',
        label: 'Go to List',
        icon: <ListChecks className="h-4 w-4 text-[var(--text-tertiary)]" />,
        shortcut: '3',
        action: () => setActiveView('list'),
      },
      {
        id: 'nav-calendar',
        group: 'Navigation',
        label: 'Go to Calendar',
        icon: <Calendar className="h-4 w-4 text-[var(--text-tertiary)]" />,
        shortcut: '4',
        action: () => setActiveView('calendar'),
      },
      {
        id: 'nav-inbox',
        group: 'Navigation',
        label: 'Go to Inbox',
        icon: <Inbox className="h-4 w-4 text-[var(--text-tertiary)]" />,
        shortcut: '5',
        action: () => setActiveView('inbox'),
      },
      {
        id: 'nav-settings',
        group: 'Navigation',
        label: 'Go to Settings',
        icon: <Settings className="h-4 w-4 text-[var(--text-tertiary)]" />,
        action: () => setActiveView('settings'),
      },
      ...state.projects.map((p) => ({
        id: `proj-${p.id}`,
        group: 'Projects',
        label: `Filter by ${p.name}`,
        subtitle: p.key,
        icon: <span style={{ backgroundColor: p.color }} className="h-2.5 w-2.5 rounded-full" />,
        action: () => {
          setFilters((prev) => ({ ...prev, projectId: p.id }));
          setActiveView('board');
        },
      })),
      ...state.tasks.slice(0, q ? 40 : 6).map((t) => ({
        id: `task-${t.id}`,
        group: 'Tasks',
        label: t.title,
        subtitle: t.id,
        icon: <StatusGlyph status={t.status} size={14} />,
        action: () => setSelectedTaskId(t.id),
      })),
    ];

    if (!q) return list;
    return list.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.subtitle?.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q)
    );
  }, [
    query,
    state.projects,
    state.tasks,
    resolvedTheme,
    openCreateTask,
    setCreateProjectModalOpen,
    setShortcutsModalOpen,
    toggleTheme,
    setActiveView,
    setFilters,
    setSelectedTaskId,
  ]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  if (!commandPaletteOpen) return null;

  const runEntry = (entry: CommandEntry | undefined) => {
    if (!entry) return;
    setCommandPaletteOpen(false);
    entry.action();
  };

  const groups = Array.from(new Set(commands.map((c) => c.group)));

  return (
    <div className="fixed inset-0 z-[70] flex items-start justify-center px-4 pt-[13vh]">
      <div
        className="animate-fade-in fixed inset-0 bg-[var(--bg-overlay)] backdrop-blur-[2px]"
        onClick={() => setCommandPaletteOpen(false)}
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-label="Command palette"
        className="tf-modal animate-scale-in relative z-10 w-full max-w-[560px] overflow-hidden rounded-xl"
      >
        {/* Search bar */}
        <div className="flex h-12 items-center gap-2.5 border-b border-[var(--border)] px-3.5">
          <Search className="h-4 w-4 shrink-0 text-[var(--text-tertiary)]" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') {
                e.preventDefault();
                setActiveIndex((i) => Math.min(i + 1, commands.length - 1));
              } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setActiveIndex((i) => Math.max(i - 1, 0));
              } else if (e.key === 'Enter') {
                e.preventDefault();
                runEntry(commands[activeIndex]);
              }
            }}
            placeholder="Type a command or search tasks..."
            className="flex-1 bg-transparent text-[13.5px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
          />
          <kbd className="font-mono-id rounded-[4px] border border-[var(--border)] bg-[var(--bg-subtle)] px-1.5 py-[1px] text-[10px] text-[var(--text-tertiary)]">
            ESC
          </kbd>
        </div>

        {/* Results */}
        <div className="max-h-[360px] overflow-y-auto p-1.5">
          {commands.length === 0 ? (
            <div className="py-10 text-center text-[13px] text-[var(--text-tertiary)]">
              No matching commands or tasks for “{query}”
            </div>
          ) : (
            groups.map((group) => (
              <div key={group} className="mb-1.5 last:mb-0">
                <div className="px-2.5 py-1 text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[var(--text-tertiary)]">
                  {group}
                </div>
                {commands
                  .filter((c) => c.group === group)
                  .map((entry) => {
                    const globalIdx = commands.indexOf(entry);
                    const isActive = globalIdx === activeIndex;
                    return (
                      <button
                        key={entry.id}
                        type="button"
                        onMouseEnter={() => setActiveIndex(globalIdx)}
                        onClick={() => runEntry(entry)}
                        className={`flex h-9 w-full items-center gap-2.5 rounded-lg px-2.5 text-left text-[13px] transition-colors ${
                          isActive
                            ? 'bg-[var(--accent-subtle)] text-[var(--text-primary)]'
                            : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]'
                        }`}
                      >
                        <span className="flex w-4 shrink-0 items-center justify-center">{entry.icon}</span>
                        <span className="flex-1 truncate font-medium">{entry.label}</span>
                        {entry.subtitle && (
                          <span className="font-mono-id text-[11px] text-[var(--text-tertiary)]">
                            {entry.subtitle}
                          </span>
                        )}
                        {entry.shortcut && (
                          <kbd className="font-mono-id rounded-[4px] border border-[var(--border)] bg-[var(--bg-surface)] px-1.5 py-[1px] text-[10px] text-[var(--text-tertiary)]">
                            {entry.shortcut}
                          </kbd>
                        )}
                      </button>
                    );
                  })}
              </div>
            ))
          )}
        </div>

        {/* Footer hints */}
        <div className="flex items-center justify-between border-t border-[var(--border-subtle)] bg-[var(--bg-app)]/60 px-3.5 py-2 text-[11px] text-[var(--text-tertiary)]">
          <div className="flex items-center gap-3">
            <span>↑↓ Navigate</span>
            <span>↵ Select</span>
            <span>Esc Close</span>
          </div>
          <span className="font-mono-id">{commands.length} items</span>
        </div>
      </div>
    </div>
  );
}

