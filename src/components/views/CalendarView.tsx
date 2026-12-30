import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { useTaskFlow } from '../../context/TaskFlowContext';
import { filterAndSortTasks } from '../../utils/filterTasks';
import { getMonthGrid, toISODate } from '../../utils/dates';
import { PRIORITY_MAP } from '../../utils/constants';
import { PriorityGlyph, StatusGlyph } from '../ui/Glyphs';
import { Avatar } from '../ui/Avatar';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function CalendarView() {
  const { state, filters, setSelectedTaskId, openCreateTask } = useTaskFlow();
  const today = new Date();
  const todayISO = toISODate(today);

  const [cursor, setCursor] = useState(() => ({ year: today.getFullYear(), month: today.getMonth() }));
  const [selectedDateISO, setSelectedDateISO] = useState<string>(todayISO);

  const visibleTasks = useMemo(
    () => filterAndSortTasks(state.tasks, filters),
    [state.tasks, filters]
  );

  const tasksByDate = useMemo(() => {
    const map = new Map<string, typeof visibleTasks>();
    for (const task of visibleTasks) {
      if (!task.dueDate) continue;
      const list = map.get(task.dueDate) ?? [];
      list.push(task);
      map.set(task.dueDate, list);
    }
    return map;
  }, [visibleTasks]);

  const gridDays = useMemo(() => getMonthGrid(cursor.year, cursor.month), [cursor.year, cursor.month]);
  const monthLabel = new Date(cursor.year, cursor.month, 1).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  const shiftMonth = (delta: number) => {
    setCursor((prev) => {
      const next = new Date(prev.year, prev.month + delta, 1);
      return { year: next.getFullYear(), month: next.getMonth() };
    });
  };

  const selectedDayTasks = tasksByDate.get(selectedDateISO) ?? [];

  return (
    <div className="flex h-full min-h-0 flex-col lg:flex-row">
      {/* Main calendar grid */}
      <div className="flex flex-1 min-h-0 flex-col">
        {/* Calendar toolbar */}
        <div className="flex h-11 shrink-0 items-center justify-between gap-2 border-b border-[var(--border-subtle)] px-3 sm:px-4">
          <div className="flex items-center gap-2">
            <h2 className="text-[14px] font-semibold tracking-[-0.015em] text-[var(--text-primary)] min-w-[140px]">
              {monthLabel}
            </h2>
            <div className="inline-flex items-center rounded-md border border-[var(--border)] bg-[var(--bg-surface)]">
              <button
                type="button"
                onClick={() => shiftMonth(-1)}
                aria-label="Previous month"
                className="inline-flex h-7 w-7 items-center justify-center text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] rounded-l-md transition-colors"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setCursor({ year: today.getFullYear(), month: today.getMonth() });
                  setSelectedDateISO(todayISO);
                }}
                className="h-7 border-x border-[var(--border)] px-2.5 text-[11.5px] font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] transition-colors"
              >
                Today
              </button>
              <button
                type="button"
                onClick={() => shiftMonth(1)}
                aria-label="Next month"
                className="inline-flex h-7 w-7 items-center justify-center text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] rounded-r-md transition-colors"
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={() => openCreateTask({ dueDate: selectedDateISO })}
            className="inline-flex h-7 items-center gap-1 rounded-md border border-[var(--border)] bg-[var(--bg-surface)] px-2.5 text-[12px] font-medium text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] transition-colors"
          >
            <Plus className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Add on selected</span>
          </button>
        </div>

        {/* Weekday header */}
        <div className="grid shrink-0 grid-cols-7 border-b border-[var(--border)] bg-[var(--bg-sidebar)]/60">
          {WEEKDAYS.map((day) => (
            <div
              key={day}
              className="px-2 py-1.5 text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[var(--text-tertiary)]"
            >
              {day}
            </div>
          ))}
        </div>

        {/* 6x7 day cells */}
        <div className="grid flex-1 min-h-0 grid-cols-7 grid-rows-6 overflow-y-auto divide-x divide-y divide-[var(--border-subtle)] bg-[var(--bg-surface)]/30">
          {gridDays.map((date) => {
            const iso = toISODate(date);
            const inMonth = date.getMonth() === cursor.month;
            const isToday = iso === todayISO;
            const isSelected = iso === selectedDateISO;
            const dayTasks = tasksByDate.get(iso) ?? [];

            return (
              <div
                key={iso}
                onClick={() => setSelectedDateISO(iso)}
                className={`group relative flex min-h-[76px] cursor-pointer flex-col p-1.5 transition-colors ${
                  isSelected
                    ? 'bg-[var(--accent-subtle)]/45'
                    : inMonth
                      ? 'hover:bg-[var(--bg-subtle)]/50'
                      : 'bg-[var(--bg-app)]/70 opacity-60 hover:opacity-85'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`tabular-nums inline-flex h-5 min-w-[20px] items-center justify-center rounded-full px-1 text-[11px] font-medium ${
                      isToday
                        ? 'bg-[var(--accent)] text-white font-semibold'
                        : isSelected
                          ? 'text-[var(--accent-text)] font-semibold'
                          : 'text-[var(--text-secondary)]'
                    }`}
                  >
                    {date.getDate()}
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      openCreateTask({ dueDate: iso });
                    }}
                    aria-label={`Add task due ${iso}`}
                    className="opacity-0 group-hover:opacity-100 inline-flex h-4 w-4 items-center justify-center rounded text-[var(--text-tertiary)] hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)] transition-all"
                  >
                    <Plus className="h-3 w-3" />
                  </button>
                </div>

                <div className="mt-1 space-y-0.5 overflow-hidden">
                  {dayTasks.slice(0, 3).map((task) => (
                    <button
                      key={task.id}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedTaskId(task.id);
                      }}
                      className={`flex w-full items-center gap-1 rounded px-1 py-[2px] text-left text-[10.5px] leading-tight transition-colors ${
                        task.status === 'done'
                          ? 'bg-[var(--bg-subtle)] text-[var(--text-tertiary)] line-through'
                          : 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-[var(--shadow-xs)] ring-1 ring-[var(--border-subtle)] hover:ring-[var(--border-strong)]'
                      }`}
                    >
                      <span
                        className="h-1.5 w-1.5 shrink-0 rounded-full"
                        style={{ backgroundColor: PRIORITY_MAP[task.priority].color }}
                      />
                      <span className="truncate font-medium">{task.title}</span>
                    </button>
                  ))}
                  {dayTasks.length > 3 && (
                    <div className="px-1 text-[10px] font-medium text-[var(--text-tertiary)]">
                      +{dayTasks.length - 3} more
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Selected Day Agenda Panel */}
      <aside className="flex h-[240px] lg:h-full w-full lg:w-[290px] shrink-0 flex-col border-t lg:border-t-0 lg:border-l border-[var(--border)] bg-[var(--bg-sidebar)]/50">
        <div className="flex h-11 shrink-0 items-center justify-between border-b border-[var(--border-subtle)] px-4">
          <div>
            <div className="text-[12.5px] font-semibold text-[var(--text-primary)]">
              {new Date(`${selectedDateISO}T00:00:00`).toLocaleDateString('en-US', {
                weekday: 'short',
                month: 'short',
                day: 'numeric',
              })}
            </div>
          </div>
          <span className="tabular-nums rounded-full bg-[var(--bg-surface)] px-2 py-0.5 text-[10.5px] font-medium text-[var(--text-tertiary)] ring-1 ring-[var(--border)]">
            {selectedDayTasks.length} due
          </span>
        </div>

        <div className="flex-1 overflow-y-auto p-3 space-y-2">
          {selectedDayTasks.length === 0 ? (
            <div className="flex h-full min-h-[120px] flex-col items-center justify-center rounded-lg border border-dashed border-[var(--border)] px-4 text-center">
              <p className="text-[12.5px] text-[var(--text-tertiary)]">No tasks due on this date</p>
              <button
                type="button"
                onClick={() => openCreateTask({ dueDate: selectedDateISO })}
                className="mt-2.5 inline-flex h-7 items-center gap-1 rounded-md bg-[var(--accent-subtle)] px-2.5 text-[11.5px] font-medium text-[var(--accent-text)] hover:bg-[var(--accent)]/20 transition-colors"
              >
                <Plus className="h-3 w-3" />
                Schedule task
              </button>
            </div>
          ) : (
            selectedDayTasks.map((task) => {
              const member = state.members.find((m) => m.id === task.assigneeId);
              return (
                <button
                  key={task.id}
                  type="button"
                  onClick={() => setSelectedTaskId(task.id)}
                  className="tf-card block w-full rounded-lg p-2.5 text-left"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <StatusGlyph status={task.status} size={13} />
                      <span className="font-mono-id text-[10.5px] text-[var(--text-tertiary)]">{task.id}</span>
                    </div>
                    <PriorityGlyph priority={task.priority} size={12} />
                  </div>
                  <div className="mt-1.5 text-[12.5px] font-medium text-[var(--text-primary)] line-clamp-2">
                    {task.title}
                  </div>
                  <div className="mt-2 flex items-center justify-between">
                    <span className="text-[11px] text-[var(--text-tertiary)]">
                      {state.projects.find((p) => p.id === task.projectId)?.name}
                    </span>
                    <Avatar member={member} size={18} />
                  </div>
                </button>
              );
            })
          )}
        </div>
      </aside>
    </div>
  );
}

