import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BatteryCharging,
  BatteryFull,
  BatteryMedium,
  Calendar,
  Check,
  Flame,
  FolderPlus,
  Play,
  Plus,
  Sparkles,
} from 'lucide-react';
import { useTaskFlow } from '../../context/TaskFlowContext';
import { formatDueDate, isDueSoon, isOverdue, toISODate } from '../../utils/dates';
import {
  computeStreak,
  EnergyLevel,
  loadStudentState,
  saveStudentState,
  StudentDashboardState,
} from '../../utils/studentStorage';
import { FocusTimerWidget } from '../dashboard/FocusTimerWidget';
import { StudyHeatmapWidget } from '../dashboard/StudyHeatmapWidget';
import { WeeklyPlannerWidget } from '../dashboard/SmartWidgets';
import { ScratchpadWidget, SmartNextPicker } from '../dashboard/SmartPickAndNotes';
import { PriorityGlyph } from '../ui/Glyphs';

type DashboardTab = 'today' | 'progress' | 'planner';
type TaskFilter = 'due' | 'all';

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

function MiniProgressRing({ pct, color, size = 44 }: { pct: number; color: string; size?: number }) {
  const stroke = 4;
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ * (1 - Math.min(1, Math.max(0, pct / 100)));
  return (
    <div className="relative flex shrink-0 items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--bg-subtle)" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          className="transition-all duration-500"
        />
      </svg>
      <span className="tabular-nums absolute text-[10.5px] font-semibold text-[var(--text-primary)]">
        {pct}%
      </span>
    </div>
  );
}

const ENERGY_OPTIONS: { id: EnergyLevel; label: string; icon: React.ReactNode }[] = [
  { id: 'high', label: 'High focus', icon: <BatteryFull className="h-3.5 w-3.5 text-[var(--success)]" /> },
  { id: 'steady', label: 'Steady', icon: <BatteryMedium className="h-3.5 w-3.5 text-[var(--accent)]" /> },
  { id: 'light', label: 'Light review', icon: <BatteryCharging className="h-3.5 w-3.5 text-[var(--warning)]" /> },
];

export function OverviewView() {
  const {
    state,
    setActiveView,
    setFilters,
    setSelectedTaskId,
    createTask,
    moveTask,
    setCreateProjectModalOpen,
    notify,
  } = useTaskFlow();

  const [tab, setTab] = useState<DashboardTab>('today');
  const [taskFilter, setTaskFilter] = useState<TaskFilter>('due');
  const [quickTitle, setQuickTitle] = useState('');
  const [student, setStudent] = useState<StudentDashboardState>(loadStudentState);
  const [focusTaskId, setFocusTaskId] = useState<string | null>(null);
  const [externalStartNonce, setExternalStartNonce] = useState(0);

  useEffect(() => {
    saveStudentState(student);
  }, [student]);

  const todayISO = toISODate(new Date());
  const todayLog = student.history[todayISO] ?? { minutes: 0, sessions: 0, tasksDone: 0 };
  const streak = useMemo(() => computeStreak(student.history), [student.history]);

  const currentUser =
    state.members.find((m) => m.id === state.settings.currentUserId) ?? state.members[0];
  const firstName = currentUser?.name.split(' ')[0] ?? 'Student';

  const openTasks = useMemo(
    () => state.tasks.filter((t) => t.status !== 'done'),
    [state.tasks]
  );

  const visibleTodayTasks = useMemo(() => {
    const base =
      taskFilter === 'due'
        ? openTasks.filter((t) => isOverdue(t.dueDate, false) || isDueSoon(t.dueDate, false))
        : openTasks;

    const sorted = [...base].sort((a, b) => {
      if (!a.dueDate && !b.dueDate) return 0;
      if (!a.dueDate) return 1;
      if (!b.dueDate) return -1;
      return a.dueDate.localeCompare(b.dueDate);
    });
    return sorted.slice(0, 8);
  }, [openTasks, taskFilter]);

  useEffect(() => {
    if (!focusTaskId && openTasks.length > 0) {
      setFocusTaskId(openTasks[0].id);
    } else if (focusTaskId && !openTasks.some((t) => t.id === focusTaskId)) {
      setFocusTaskId(openTasks[0]?.id ?? null);
    }
  }, [focusTaskId, openTasks]);

  const dueSoonCount = useMemo(
    () => openTasks.filter((t) => isOverdue(t.dueDate, false) || isDueSoon(t.dueDate, false)).length,
    [openTasks]
  );

  const projectSummaries = useMemo(() => {
    return state.projects.map((project) => {
      const pTasks = state.tasks.filter((t) => t.projectId === project.id);
      const done = pTasks.filter((t) => t.status === 'done').length;
      const open = pTasks.length - done;
      const pct = pTasks.length > 0 ? Math.round((done / pTasks.length) * 100) : 0;
      const overdue = pTasks.filter((t) => isOverdue(t.dueDate, t.status === 'done')).length;
      return { project, total: pTasks.length, done, open, pct, overdue };
    });
  }, [state.projects, state.tasks]);

  const recordSession = useCallback(
    (minutes: number) => {
      setStudent((prev) => {
        const cur = prev.history[todayISO] ?? { minutes: 0, sessions: 0, tasksDone: 0 };
        const nextHistory = {
          ...prev.history,
          [todayISO]: {
            ...cur,
            sessions: cur.sessions + 1,
            minutes: cur.minutes + minutes,
          },
        };
        const nextStreak = computeStreak(nextHistory);
        return {
          ...prev,
          history: nextHistory,
          bestStreak: Math.max(prev.bestStreak, nextStreak),
        };
      });
      notify({
        title: `Focus session logged (+${minutes}m)`,
        description: 'Study Progress heatmap updated.',
        tone: 'success',
      });
    },
    [todayISO, notify]
  );

  const handleCompleteTask = useCallback(
    (taskId: string) => {
      moveTask(taskId, 'done');
      setStudent((prev) => {
        const cur = prev.history[todayISO] ?? { minutes: 0, sessions: 0, tasksDone: 0 };
        const nextHistory = {
          ...prev.history,
          [todayISO]: {
            ...cur,
            tasksDone: cur.tasksDone + 1,
          },
        };
        const nextStreak = computeStreak(nextHistory);
        return {
          ...prev,
          history: nextHistory,
          bestStreak: Math.max(prev.bestStreak, nextStreak),
        };
      });
    },
    [moveTask, todayISO]
  );

  const handleQuickAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = quickTitle.trim();
    if (!clean) return;
    createTask({
      title: clean,
      status: 'todo',
      priority: 'medium',
      dueDate: taskFilter === 'due' ? todayISO : null,
      assigneeId: state.settings.currentUserId,
    });
    setQuickTitle('');
  };

  const handleStartFocusOnTask = (taskId: string) => {
    setFocusTaskId(taskId);
    setTab('today');
    setExternalStartNonce((n) => n + 1);
  };

  const handleConvertNoteToTask = (line: string) => {
    createTask({
      title: line,
      status: 'todo',
      priority: 'medium',
      assigneeId: state.settings.currentUserId,
    });
    setStudent((prev) => {
      const lines = prev.scratchpad.split('\n');
      const idx = lines.findIndex((l) => l.replace(/^[-*•]\s*/, '').trim() === line);
      if (idx >= 0) lines.splice(idx, 1);
      return { ...prev, scratchpad: lines.join('\n').trimStart() };
    });
  };

  const tabs: { id: DashboardTab; label: string }[] = [
    { id: 'today', label: 'Today' },
    { id: 'progress', label: 'Study Progress' },
    { id: 'planner', label: 'Planner & Notes' },
  ];

  return (
    <div className="h-full overflow-y-auto bg-[var(--bg-app)] px-5 py-7 sm:px-8 sm:py-8">
      <div className="mx-auto max-w-[1040px]">
        {/* Calm, spacious greeting header */}
        <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-[24px] sm:text-[26px] font-semibold tracking-[-0.025em] text-[var(--text-primary)] leading-tight">
              {getGreeting()}, {firstName}
            </h2>
            <p className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[13.5px] text-[var(--text-tertiary)]">
              <span className="tabular-nums">
                {dueSoonCount === 0 ? 'Nothing due soon' : `${dueSoonCount} task${dueSoonCount === 1 ? '' : 's'} due soon`}
              </span>
              <span className="text-[var(--text-muted)]">·</span>
              <span className="inline-flex items-center gap-1 tabular-nums text-[var(--text-secondary)]">
                <Flame className="h-3.5 w-3.5 text-orange-500" />
                {streak}-day streak
              </span>
              <span className="text-[var(--text-muted)]">·</span>
              <span className="tabular-nums">{todayLog.minutes} min focused today</span>
            </p>
          </div>

          <button
            type="button"
            onClick={() => setActiveView('board')}
            className="inline-flex h-8 w-fit items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--bg-surface)] px-3 text-[12.5px] font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            Open Kanban board
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </header>

        {/* Clean underline tab navigation — keeps each screen calm and focused */}
        <nav
          aria-label="Dashboard sections"
          className="mt-6 flex items-center gap-6 border-b border-[var(--border)]"
        >
          {tabs.map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`relative pb-2.5 text-[13px] font-medium transition-colors cursor-pointer ${
                  active
                    ? 'text-[var(--text-primary)]'
                    : 'text-[var(--text-tertiary)] hover:text-[var(--text-secondary)]'
                }`}
              >
                {item.label}
                {active && (
                  <span className="absolute inset-x-0 bottom-[-1px] h-[2px] rounded-full bg-[var(--accent)]" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Tab Content — spacious, clean, only 2 focused panels at a time */}
        <div className="mt-6">
          {tab === 'today' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left: Clean Task Checklist */}
              <section className="lg:col-span-7">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <div className="inline-flex items-center gap-1 rounded-lg bg-[var(--bg-subtle)] p-0.5">
                    <button
                      type="button"
                      onClick={() => setTaskFilter('due')}
                      className={`rounded-md px-3 py-1 text-[12px] font-medium transition-all cursor-pointer ${
                        taskFilter === 'due'
                          ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-[var(--shadow-xs)]'
                          : 'text-[var(--text-tertiary)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      Due soon ({dueSoonCount})
                    </button>
                    <button
                      type="button"
                      onClick={() => setTaskFilter('all')}
                      className={`rounded-md px-3 py-1 text-[12px] font-medium transition-all cursor-pointer ${
                        taskFilter === 'all'
                          ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-[var(--shadow-xs)]'
                          : 'text-[var(--text-tertiary)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      All open ({openTasks.length})
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => setActiveView('list')}
                    className="text-[12px] font-medium text-[var(--text-tertiary)] hover:text-[var(--accent-text)] transition-colors cursor-pointer"
                  >
                    See full list
                  </button>
                </div>

                {/* Simple quick-add bar */}
                <form onSubmit={handleQuickAdd} className="mb-4 flex items-center gap-2">
                  <div className="relative flex-1">
                    <Plus className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
                    <input
                      type="text"
                      value={quickTitle}
                      onChange={(e) => setQuickTitle(e.target.value)}
                      placeholder="Add a task for today..."
                      aria-label="Add a task"
                      className="h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] pl-9 pr-3 text-[13.5px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] transition-colors hover:border-[var(--border-strong)] focus:border-[var(--accent)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-ring)]"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={!quickTitle.trim()}
                    className="h-10 shrink-0 rounded-xl bg-[var(--accent)] px-4 text-[13px] font-medium text-white transition-colors hover:bg-[var(--accent-hover)] disabled:opacity-40 cursor-pointer"
                  >
                    Add
                  </button>
                </form>

                {/* Clean airy task list */}
                <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] divide-y divide-[var(--border-subtle)] overflow-hidden">
                  {visibleTodayTasks.length === 0 ? (
                    <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
                      <Sparkles className="h-5 w-5 text-[var(--success)]" />
                      <p className="mt-2.5 text-[14px] font-medium text-[var(--text-primary)]">
                        All clear for now
                      </p>
                      <p className="mt-1 text-[12.5px] text-[var(--text-tertiary)]">
                        Add a new task above or switch to “All open”.
                      </p>
                    </div>
                  ) : (
                    visibleTodayTasks.map((task) => {
                      const project = state.projects.find((p) => p.id === task.projectId);
                      const overdue = isOverdue(task.dueDate, false);
                      const soon = isDueSoon(task.dueDate, false);
                      return (
                        <div
                          key={task.id}
                          onClick={() => setSelectedTaskId(task.id)}
                          className="group flex cursor-pointer items-center gap-3.5 px-4 py-3.5 transition-colors hover:bg-[var(--bg-surface-hover)]"
                        >
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleCompleteTask(task.id);
                            }}
                            aria-label={`Complete ${task.title}`}
                            title="Mark done"
                            className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-[1.5px] border-[var(--border-strong)] bg-white text-transparent transition-all hover:border-[var(--success)] hover:bg-[var(--success-subtle)] hover:text-[var(--success)] dark:bg-transparent cursor-pointer"
                          >
                            <Check className="h-3 w-3 stroke-[2.5]" />
                          </button>

                          <div className="min-w-0 flex-1">
                            <div className="truncate text-[13.5px] font-medium text-[var(--text-primary)]">
                              {task.title}
                            </div>
                            <div className="mt-0.5 flex items-center gap-2 text-[11.5px] text-[var(--text-tertiary)]">
                              {project && (
                                <span className="inline-flex items-center gap-1.5">
                                  <span
                                    style={{ backgroundColor: project.color }}
                                    className="h-1.5 w-1.5 rounded-full"
                                  />
                                  {project.name}
                                </span>
                              )}
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleStartFocusOnTask(task.id);
                            }}
                            title="Focus on this task"
                            aria-label={`Start focus timer for ${task.title}`}
                            className="opacity-0 group-hover:opacity-100 focus:opacity-100 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-[var(--text-tertiary)] hover:bg-[var(--accent-subtle)] hover:text-[var(--accent)] transition-all cursor-pointer"
                          >
                            <Play className="h-3 w-3 fill-current" />
                          </button>

                          <PriorityGlyph priority={task.priority} size={12} className="shrink-0 opacity-85" />

                          {task.dueDate && (
                            <span
                              className={`tabular-nums inline-flex shrink-0 items-center gap-1 rounded-md px-2 py-0.5 text-[11.5px] font-medium ${
                                overdue
                                  ? 'bg-[var(--danger-subtle)] text-[var(--danger)]'
                                  : soon
                                    ? 'bg-[var(--warning-subtle)] text-[var(--warning)]'
                                    : 'text-[var(--text-tertiary)]'
                              }`}
                            >
                              <Calendar className="h-3 w-3" />
                              {formatDueDate(task.dueDate)}
                            </span>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              </section>

              {/* Right: Single Calm Focus Timer */}
              <div className="lg:col-span-5">
                <FocusTimerWidget
                  openTasks={openTasks}
                  selectedTaskId={focusTaskId}
                  onSelectTask={setFocusTaskId}
                  sessionsToday={todayLog.sessions}
                  minutesToday={todayLog.minutes}
                  dailyGoal={student.dailyGoalSessions}
                  onChangeGoal={(next) => setStudent((prev) => ({ ...prev, dailyGoalSessions: next }))}
                  onCompleteSession={recordSession}
                  onCompleteTask={handleCompleteTask}
                  externalStartNonce={externalStartNonce}
                />
              </div>
            </div>
          )}

          {tab === 'progress' && (
            <div className="space-y-6">
              {/* Energy switcher + Smart Recommendation */}
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[12.5px] font-medium text-[var(--text-secondary)]">
                    How is your energy right now?
                  </span>
                  <div className="inline-flex rounded-lg bg-[var(--bg-subtle)] p-0.5">
                    {ENERGY_OPTIONS.map((opt) => {
                      const active = student.energy === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setStudent((prev) => ({ ...prev, energy: opt.id }))}
                          className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[12px] font-medium transition-all cursor-pointer ${
                            active
                              ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-[var(--shadow-xs)]'
                              : 'text-[var(--text-tertiary)] hover:text-[var(--text-primary)]'
                          }`}
                        >
                          {opt.icon}
                          <span>{opt.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <SmartNextPicker
                  openTasks={openTasks}
                  projects={state.projects}
                  energy={student.energy}
                  onStartFocus={handleStartFocusOnTask}
                  onComplete={handleCompleteTask}
                  onOpenTask={(id) => setSelectedTaskId(id)}
                />
              </div>

              {/* 12-week heatmap */}
              <StudyHeatmapWidget history={student.history} bestStreak={student.bestStreak} />

              {/* Course / Project Progress Rings */}
              <section>
                <div className="mb-3 flex items-center justify-between">
                  <h3 className="text-[13.5px] font-semibold text-[var(--text-primary)]">
                    Courses & projects
                  </h3>
                  <button
                    type="button"
                    onClick={() => setCreateProjectModalOpen(true)}
                    className="inline-flex items-center gap-1 text-[12px] font-medium text-[var(--accent-text)] hover:underline cursor-pointer"
                  >
                    <FolderPlus className="h-3.5 w-3.5" />
                    New course
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                  {projectSummaries.map(({ project, total, done, open, pct, overdue }) => (
                    <button
                      key={project.id}
                      type="button"
                      onClick={() => {
                        setFilters((prev) => ({ ...prev, projectId: project.id, onlyOverdue: false }));
                        setActiveView('board');
                      }}
                      className="tf-card group flex items-center gap-3.5 rounded-xl p-4 text-left cursor-pointer"
                    >
                      <MiniProgressRing pct={pct} color={project.color} size={46} />
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-[13px] font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent-text)] transition-colors">
                          {project.name}
                        </div>
                        <div className="mt-0.5 text-[11.5px] text-[var(--text-tertiary)] tabular-nums">
                          {done}/{total} done · {open} left
                        </div>
                        {overdue > 0 && (
                          <div className="mt-0.5 text-[11px] font-medium text-[var(--danger)]">
                            {overdue} overdue
                          </div>
                        )}
                      </div>
                    </button>
                  ))}
                </div>
              </section>
            </div>
          )}

          {tab === 'planner' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
              <WeeklyPlannerWidget
                tasks={state.tasks}
                projects={state.projects}
                onCompleteTask={handleCompleteTask}
                onOpenTask={(id) => setSelectedTaskId(id)}
                onQuickCreateForDate={(title, dueDate) =>
                  createTask({
                    title,
                    dueDate,
                    status: 'todo',
                    priority: 'medium',
                    assigneeId: state.settings.currentUserId,
                  })
                }
                onOpenCalendar={() => setActiveView('calendar')}
              />

              <ScratchpadWidget
                value={student.scratchpad}
                onChange={(next) => setStudent((prev) => ({ ...prev, scratchpad: next }))}
                onConvertLineToTask={handleConvertNoteToTask}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
