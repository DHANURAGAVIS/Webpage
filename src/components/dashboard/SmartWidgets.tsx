import React, { useMemo, useState } from 'react';
import { Calendar, Check, Plus } from 'lucide-react';
import { Task, Project } from '../../types';
import { addDays, toISODate } from '../../utils/dates';
import { PriorityGlyph } from '../ui/Glyphs';

interface WeeklyPlannerWidgetProps {
  tasks: Task[];
  projects: Project[];
  onCompleteTask: (taskId: string) => void;
  onOpenTask: (taskId: string) => void;
  onQuickCreateForDate: (title: string, dueDate: string) => void;
  onOpenCalendar: () => void;
}

export function WeeklyPlannerWidget({
  tasks,
  projects,
  onCompleteTask,
  onOpenTask,
  onQuickCreateForDate,
  onOpenCalendar,
}: WeeklyPlannerWidgetProps) {
  const today = new Date();
  const todayISO = toISODate(today);
  const [selectedISO, setSelectedISO] = useState(todayISO);
  const [draft, setDraft] = useState('');

  const weekDays = useMemo(() => {
    return Array.from({ length: 7 }).map((_, i) => {
      const date = addDays(today, i);
      const iso = toISODate(date);
      const due = tasks.filter((t) => t.dueDate === iso && t.status !== 'done');
      return {
        iso,
        weekday: date.toLocaleDateString('en-US', { weekday: 'short' }),
        dayNum: date.getDate(),
        isToday: iso === todayISO,
        count: due.length,
        hasUrgent: due.some((t) => t.priority === 'urgent' || t.priority === 'high'),
      };
    });
  }, [tasks, todayISO]);

  const dayTasks = useMemo(() => {
    return tasks.filter((t) => t.dueDate === selectedISO);
  }, [tasks, selectedISO]);

  const selectedLabel = new Date(`${selectedISO}T00:00:00`).toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = draft.trim();
    if (!clean) return;
    onQuickCreateForDate(clean, selectedISO);
    setDraft('');
  };

  return (
    <section className="tf-card flex flex-col rounded-xl p-4 sm:p-5">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h3 className="text-[13.5px] font-semibold text-[var(--text-primary)]">
            Next 7 days
          </h3>
          <p className="mt-0.5 text-[11.5px] text-[var(--text-tertiary)]">
            {selectedLabel}
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenCalendar}
          className="inline-flex items-center gap-1 rounded-md border border-[var(--border)] bg-[var(--bg-surface)] px-2 py-1 text-[11.5px] font-medium text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
        >
          <Calendar className="h-3 w-3" />
          Month
        </button>
      </div>

      {/* Interactive 7-day pill strip */}
      <div className="mt-3.5 grid grid-cols-7 gap-1.5">
        {weekDays.map((d) => {
          const active = d.iso === selectedISO;
          return (
            <button
              key={d.iso}
              type="button"
              onClick={() => setSelectedISO(d.iso)}
              className={`flex flex-col items-center rounded-lg border py-2 px-1 transition-all cursor-pointer ${
                active
                  ? 'border-[var(--accent)] bg-[var(--accent)] text-white shadow-[var(--shadow-xs)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-app)]/70 text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-surface)]'
              }`}
            >
              <span
                className={`text-[10px] font-medium uppercase ${
                  active ? 'text-white/80' : 'text-[var(--text-tertiary)]'
                }`}
              >
                {d.isToday ? 'Today' : d.weekday}
              </span>
              <span className="tabular-nums mt-0.5 text-[14px] font-semibold leading-tight">
                {d.dayNum}
              </span>
              <div className="mt-1 flex h-1.5 items-center gap-0.5">
                {d.count > 0 && (
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{
                      backgroundColor: active
                        ? '#ffffff'
                        : d.hasUrgent
                          ? 'var(--danger)'
                          : 'var(--accent)',
                    }}
                  />
                )}
                {d.count > 1 && (
                  <span
                    className="h-1.5 w-1.5 rounded-full opacity-60"
                    style={{ backgroundColor: active ? '#ffffff' : 'var(--accent)' }}
                  />
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* Selected Day Agenda */}
      <div className="mt-3.5 flex-1 space-y-1.5 min-h-[112px]">
        {dayTasks.length === 0 ? (
          <div className="flex h-[108px] flex-col items-center justify-center rounded-lg border border-dashed border-[var(--border)] px-3 text-center">
            <p className="text-[12px] text-[var(--text-tertiary)]">
              Light day — nothing due on this date.
            </p>
          </div>
        ) : (
          dayTasks.map((task) => {
            const isDone = task.status === 'done';
            const project = projects.find((p) => p.id === task.projectId);
            return (
              <div
                key={task.id}
                onClick={() => onOpenTask(task.id)}
                className="group flex cursor-pointer items-center gap-2.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-app)]/55 px-2.5 py-2 transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--bg-surface)]"
              >
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    if (!isDone) onCompleteTask(task.id);
                  }}
                  aria-label={`Complete ${task.id}`}
                  className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border transition-all cursor-pointer ${
                    isDone
                      ? 'border-[var(--success)] bg-[var(--success)] text-white'
                      : 'border-[var(--border-strong)] bg-[var(--bg-surface)] text-transparent hover:border-[var(--success)] hover:text-[var(--success)]'
                  }`}
                >
                  <Check className="h-2.5 w-2.5 stroke-[3]" />
                </button>
                <div className="min-w-0 flex-1">
                  <div
                    className={`truncate text-[12.5px] font-medium ${
                      isDone ? 'text-[var(--text-tertiary)] line-through' : 'text-[var(--text-primary)]'
                    }`}
                  >
                    {task.title}
                  </div>
                </div>
                {project && (
                  <span
                    style={{ backgroundColor: project.color }}
                    title={project.name}
                    className="h-1.5 w-1.5 rounded-full shrink-0"
                  />
                )}
                <PriorityGlyph priority={task.priority} size={11} className="shrink-0" />
              </div>
            );
          })
        )}
      </div>

      {/* Quick schedule input for the selected day */}
      <form onSubmit={handleAdd} className="mt-3 flex items-center gap-1.5">
        <div className="relative flex-1">
          <Plus className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-tertiary)]" />
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={`Add task due ${selectedISO === todayISO ? 'today' : selectedLabel.split(',')[1]?.trim()}...`}
            className="h-8 w-full rounded-md border border-[var(--border)] bg-[var(--bg-surface)] pl-8 pr-2.5 text-[12px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-ring)]"
          />
        </div>
        <button
          type="submit"
          disabled={!draft.trim()}
          className="h-8 shrink-0 rounded-md bg-[var(--accent)] px-2.5 text-[11.5px] font-medium text-white disabled:opacity-40 hover:bg-[var(--accent-hover)] transition-colors cursor-pointer"
        >
          Schedule
        </button>
      </form>
    </section>
  );
}

