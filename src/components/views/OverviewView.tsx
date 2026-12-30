import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BatteryCharging,
  BatteryFull,
  BatteryMedium,
  Clock,
  Flame,
  FolderPlus,
  Inbox,
  Kanban,
  Plus,
} from 'lucide-react';
import { useTaskFlow } from '../../context/TaskFlowContext';
import { toISODate } from '../../utils/dates';
import { isDueSoon, isOverdue } from '../../utils/dates';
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
    unreadInboxCount,
    notify,
  } = useTaskFlow();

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

  // Pick a default focus task automatically if none selected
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
        description: 'Your study streak heatmap has been updated.',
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

  const handleStartFocusOnTask = (taskId: string) => {
    setFocusTaskId(taskId);
    setExternalStartNonce((n) => n + 1);
    document.getElementById('tf-focus-studio')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };

  const handleConvertNoteToTask = (line: string) => {
    createTask({
      title: line,
      status: 'todo',
      priority: 'medium',
      assigneeId: state.settings.currentUserId,
    });
    // Remove the converted top line from scratchpad
    setStudent((prev) => {
      const lines = prev.scratchpad.split('\n');
      const idx = lines.findIndex((l) => l.replace(/^[-*•]\s*/, '').trim() === line);
      if (idx >= 0) lines.splice(idx, 1);
      return { ...prev, scratchpad: lines.join('\n').trimStart() };
    });
  };

  return (
    <div className="h-full overflow-y-auto px-4 py-5 sm:px-6 sm:py-6">
      <div className="mx-auto max-w-[1200px] space-y-5">
        {/* Personalized Student Header + Energy Switcher + Live Chips */}
        <div className="flex flex-col gap-3.5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11.5px] font-medium uppercase tracking-[0.06em] text-[var(--text-tertiary)]">
                {new Date().toLocaleDateString('en-US', {
                  weekday: 'long',
                  month: 'long',
                  day: 'numeric',
                })}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-orange-500/12 px-2 py-0.5 text-[11px] font-semibold text-orange-600 dark:text-orange-400 tabular-nums">
                <Flame className="h-3 w-3" />
                {streak}d streak
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-[var(--accent-subtle)] px-2 py-0.5 text-[11px] font-medium text-[var(--accent-text)] tabular-nums">
                <Clock className="h-3 w-3" />
                {todayLog.minutes}m today
              </span>
              {dueSoonCount > 0 && (
                <button
                  type="button"
                  onClick={() => setActiveView('list')}
                  className="inline-flex items-center gap-1 rounded-full bg-[var(--warning-subtle)] px-2 py-0.5 text-[11px] font-medium text-[var(--warning)] tabular-nums hover:opacity-85 cursor-pointer"
                >
                  {dueSoonCount} due soon
                </button>
              )}
              {unreadInboxCount > 0 && (
                <button
                  type="button"
                  onClick={() => setActiveView('inbox')}
                  className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--bg-surface)] px-2 py-0.5 text-[11px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer tabular-nums"
                >
                  <Inbox className="h-3 w-3" />
                  {unreadInboxCount} unread
                </button>
              )}
            </div>

            <h2 className="mt-1.5 text-[22px] sm:text-[24px] font-semibold tracking-[-0.025em] text-[var(--text-primary)] leading-tight">
              {getGreeting()}, {firstName} — ready to study?
            </h2>
          </div>

          {/* Interactive Energy Mode Selector */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11.5px] font-medium text-[var(--text-tertiary)]">Energy:</span>
            <div className="inline-flex rounded-lg border border-[var(--border)] bg-[var(--bg-sidebar)] p-0.5">
              {ENERGY_OPTIONS.map((opt) => {
                const active = student.energy === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setStudent((prev) => ({ ...prev, energy: opt.id }))}
                    className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[11.5px] font-medium transition-all cursor-pointer ${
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
            <button
              type="button"
              onClick={() => setActiveView('board')}
              className="hidden sm:inline-flex h-8 items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--bg-surface)] px-3 text-[12px] font-medium text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
            >
              <Kanban className="h-3.5 w-3.5" />
              Board
            </button>
          </div>
        </div>

        {/* Asymmetric Interactive Bento Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-stretch">
          {/* Left Hero Column: Focus Timer Studio */}
          <div id="tf-focus-studio" className="lg:col-span-4 flex flex-col">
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

          {/* Right 8 Columns: Smart Pick + Heatmap + (Weekly Planner & Scratchpad) */}
          <div className="lg:col-span-8 flex flex-col gap-3.5">
            <SmartNextPicker
              openTasks={openTasks}
              projects={state.projects}
              energy={student.energy}
              onStartFocus={handleStartFocusOnTask}
              onComplete={handleCompleteTask}
              onOpenTask={(id) => setSelectedTaskId(id)}
            />

            <StudyHeatmapWidget history={student.history} bestStreak={student.bestStreak} />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 flex-1">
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
          </div>
        </div>

        {/* Bottom Track / Course Mastery Rings */}
        <section>
          <div className="mb-2.5 flex items-center justify-between px-0.5">
            <div>
              <h3 className="text-[13.5px] font-semibold text-[var(--text-primary)]">
                Courses & project mastery
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setCreateProjectModalOpen(true)}
              className="inline-flex items-center gap-1 text-[12px] font-medium text-[var(--accent-text)] hover:underline cursor-pointer"
            >
              <FolderPlus className="h-3.5 w-3.5" />
              New track
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {projectSummaries.map(({ project, total, done, open, pct, overdue }) => (
              <button
                key={project.id}
                type="button"
                onClick={() => {
                  setFilters((prev) => ({ ...prev, projectId: project.id, onlyOverdue: false }));
                  setActiveView('board');
                }}
                className="tf-card group flex items-center gap-3.5 rounded-xl p-3.5 text-left cursor-pointer"
              >
                <MiniProgressRing pct={pct} color={project.color} size={46} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span className="truncate text-[13px] font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent-text)] transition-colors">
                      {project.name}
                    </span>
                  </div>
                  <div className="mt-0.5 text-[11.5px] text-[var(--text-tertiary)] tabular-nums">
                    {done}/{total} done · {open} left
                  </div>
                  <div className="mt-1 flex items-center justify-between text-[11px]">
                    {overdue > 0 ? (
                      <span className="font-medium text-[var(--danger)]">{overdue} overdue</span>
                    ) : (
                      <span className="text-[var(--text-muted)] group-hover:text-[var(--text-secondary)] inline-flex items-center gap-0.5 transition-colors">
                        Open board <ArrowRight className="h-3 w-3" />
                      </span>
                    )}
                  </div>
                </div>
              </button>
            ))}

            {projectSummaries.length < 4 && (
              <button
                type="button"
                onClick={() => setCreateProjectModalOpen(true)}
                className="flex min-h-[76px] items-center justify-center gap-2 rounded-xl border border-dashed border-[var(--border-strong)] text-[12.5px] font-medium text-[var(--text-tertiary)] hover:border-[var(--accent)] hover:text-[var(--accent-text)] transition-colors cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                Add course or project
              </button>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
