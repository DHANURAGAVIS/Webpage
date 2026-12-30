import { useEffect, useState } from 'react';
import {
  Check,
  Minus,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { Task } from '../../types';
import { Dropdown } from '../ui/Dropdown';
import { PriorityGlyph } from '../ui/Glyphs';
import { playSoftChime, setAmbientFocusNoise, stopAmbientFocusNoise } from '../../utils/focusAudio';

export type TimerMode = 'focus' | 'deep' | 'break';

const MODE_SECONDS: Record<TimerMode, { label: string; seconds: number; minutes: number; color: string }> = {
  focus: { label: 'Focus', seconds: 25 * 60, minutes: 25, color: 'var(--accent)' },
  deep: { label: 'Deep Work', seconds: 50 * 60, minutes: 50, color: '#8b5cf6' },
  break: { label: 'Break', seconds: 5 * 60, minutes: 5, color: 'var(--success)' },
};

interface FocusTimerWidgetProps {
  openTasks: Task[];
  selectedTaskId: string | null;
  onSelectTask: (id: string | null) => void;
  sessionsToday: number;
  minutesToday: number;
  dailyGoal: number;
  onChangeGoal: (next: number) => void;
  onCompleteSession: (minutes: number) => void;
  onCompleteTask: (taskId: string) => void;
  externalStartNonce: number;
}

export function FocusTimerWidget({
  openTasks,
  selectedTaskId,
  onSelectTask,
  sessionsToday,
  minutesToday,
  dailyGoal,
  onChangeGoal,
  onCompleteSession,
  onCompleteTask,
  externalStartNonce,
}: FocusTimerWidgetProps) {
  const [mode, setMode] = useState<TimerMode>('focus');
  const [duration, setDuration] = useState(MODE_SECONDS.focus.seconds);
  const [remaining, setRemaining] = useState(MODE_SECONDS.focus.seconds);
  const [running, setRunning] = useState(false);
  const [soundOn, setSoundOn] = useState(false);
  const [justFinished, setJustFinished] = useState(false);

  const activeTask = openTasks.find((t) => t.id === selectedTaskId) ?? null;

  // Start timer automatically when user clicks "Start Focus" from Smart Picker
  useEffect(() => {
    if (externalStartNonce > 0) {
      setMode('focus');
      setDuration(MODE_SECONDS.focus.seconds);
      setRemaining(MODE_SECONDS.focus.seconds);
      setRunning(true);
      setJustFinished(false);
    }
  }, [externalStartNonce]);

  // Countdown tick
  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setRemaining((prev) => {
        if (prev <= 1) {
          setRunning(false);
          setJustFinished(true);
          playSoftChime();
          if (mode !== 'break') {
            onCompleteSession(Math.round(duration / 60));
          }
          window.setTimeout(() => setJustFinished(false), 3200);
          return MODE_SECONDS[mode].seconds;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running, mode, duration, onCompleteSession]);

  // Ambient focus audio follows running + soundOn
  useEffect(() => {
    setAmbientFocusNoise(running && soundOn);
  }, [running, soundOn]);

  useEffect(() => {
    return () => stopAmbientFocusNoise();
  }, []);

  const switchMode = (next: TimerMode) => {
    setRunning(false);
    setMode(next);
    setDuration(MODE_SECONDS[next].seconds);
    setRemaining(MODE_SECONDS[next].seconds);
    setJustFinished(false);
  };

  const resetTimer = () => {
    setRunning(false);
    setRemaining(MODE_SECONDS[mode].seconds);
    setDuration(MODE_SECONDS[mode].seconds);
    setJustFinished(false);
  };

  const addFiveMinutes = () => {
    setDuration((d) => d + 300);
    setRemaining((r) => r + 300);
  };

  const logSessionNow = () => {
    const elapsedMin = Math.max(5, Math.round((duration - remaining) / 60) || MODE_SECONDS[mode].minutes);
    playSoftChime();
    onCompleteSession(elapsedMin);
    setRunning(false);
    setRemaining(MODE_SECONDS[mode].seconds);
    setDuration(MODE_SECONDS[mode].seconds);
    setJustFinished(true);
    window.setTimeout(() => setJustFinished(false), 2600);
  };

  const mins = String(Math.floor(remaining / 60)).padStart(2, '0');
  const secs = String(remaining % 60).padStart(2, '0');
  const progress = duration > 0 ? Math.min(1, Math.max(0, 1 - remaining / duration)) : 0;

  const size = 188;
  const stroke = 8;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - progress);
  const accentColor = MODE_SECONDS[mode].color;

  return (
    <section className="tf-card relative flex h-full flex-col overflow-hidden rounded-xl p-4 sm:p-5">
      {/* Header: Mode switcher + Sound toggle */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex rounded-lg border border-[var(--border)] bg-[var(--bg-sidebar)] p-0.5">
          {(['focus', 'deep', 'break'] as TimerMode[]).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => switchMode(m)}
              className={`rounded-md px-2.5 py-1 text-[11.5px] font-medium transition-all cursor-pointer ${
                mode === m
                  ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-[var(--shadow-xs)]'
                  : 'text-[var(--text-tertiary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {MODE_SECONDS[m].label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setSoundOn((v) => !v)}
          title={soundOn ? 'Mute calm focus ambience' : 'Enable calm focus ambience while timer runs'}
          aria-label={soundOn ? 'Mute focus ambience' : 'Enable focus ambience'}
          className={`inline-flex h-7 items-center gap-1.5 rounded-md border px-2 text-[11px] font-medium transition-colors cursor-pointer ${
            soundOn
              ? 'border-[var(--accent)]/40 bg-[var(--accent-subtle)] text-[var(--accent-text)]'
              : 'border-[var(--border)] bg-[var(--bg-surface)] text-[var(--text-tertiary)] hover:text-[var(--text-primary)]'
          }`}
        >
          {soundOn ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
          <span className="hidden sm:inline">{soundOn ? 'Ambience' : 'Muted'}</span>
        </button>
      </div>

      {/* Center Circular Timer Ring */}
      <div className="my-4 flex flex-1 flex-col items-center justify-center">
        <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
          <svg width={size} height={size} className="-rotate-90">
            {/* Subtle outer dial ticks */}
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius + 6}
              fill="none"
              stroke="var(--border)"
              strokeWidth="1.5"
              strokeDasharray="1.5 11.4"
              strokeLinecap="round"
              opacity="0.7"
            />
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke="var(--bg-subtle)"
              strokeWidth={stroke}
            />
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke={justFinished ? 'var(--success)' : accentColor}
              strokeWidth={stroke}
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              style={{
                transition: running ? 'stroke-dashoffset 1s linear, stroke 300ms ease' : 'stroke-dashoffset 300ms ease',
              }}
            />
          </svg>

          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[var(--text-tertiary)]">
              {justFinished ? 'Session logged' : running ? (mode === 'break' ? 'Recharging' : 'Focusing') : 'Ready'}
            </span>
            <span className="font-mono-id mt-1 text-[42px] font-semibold tracking-[-0.04em] text-[var(--text-primary)] leading-none tabular-nums">
              {mins}:{secs}
            </span>
            <button
              type="button"
              onClick={addFiveMinutes}
              className="mt-2 rounded-full border border-[var(--border)] bg-[var(--bg-app)] px-2 py-0.5 text-[10.5px] font-medium text-[var(--text-tertiary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
            >
              +5 min
            </button>
          </div>
        </div>

        {/* Transport controls */}
        <div className="mt-4 flex items-center gap-2">
          <button
            type="button"
            onClick={resetTimer}
            title="Reset timer"
            aria-label="Reset timer"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={() => setRunning((r) => !r)}
            className={`inline-flex h-9 min-w-[118px] items-center justify-center gap-2 rounded-lg px-4 text-[12.5px] font-semibold shadow-[var(--shadow-xs)] transition-all hover:opacity-92 cursor-pointer ${
              running ? 'bg-[var(--text-primary)] text-[var(--bg-app)]' : 'text-white'
            }`}
            style={running ? undefined : { backgroundColor: accentColor }}
          >
            {running ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5 fill-current" />}
            {running ? 'Pause' : 'Start focus'}
          </button>

          {mode !== 'break' && (
            <button
              type="button"
              onClick={logSessionNow}
              title="Log this study session now"
              aria-label="Log study session"
              className="inline-flex h-9 items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--bg-surface)] px-2.5 text-[11.5px] font-medium text-[var(--text-secondary)] hover:border-[var(--success)]/50 hover:bg-[var(--success-subtle)] hover:text-[var(--success)] transition-colors cursor-pointer"
            >
              <Check className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Log</span>
            </button>
          )}
        </div>
      </div>

      {/* Linked Task Picker */}
      <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-app)]/70 p-2.5">
        <div className="mb-1 flex items-center justify-between">
          <span className="text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[var(--text-tertiary)]">
            Working on
          </span>
          {activeTask && (
            <button
              type="button"
              onClick={() => onCompleteTask(activeTask.id)}
              className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--success)] hover:underline cursor-pointer"
            >
              <Check className="h-3 w-3" />
              Done
            </button>
          )}
        </div>
        <Dropdown
          fullWidth
          widthClass="w-full min-w-[240px]"
          placement="top"
          header="Choose an assignment or task"
          value={selectedTaskId ?? '__none'}
          onSelect={(val) => onSelectTask(val === '__none' ? null : val)}
          options={[
            { value: '__none', label: 'Free study session' },
            ...openTasks.slice(0, 12).map((t) => ({
              value: t.id,
              label: t.title,
              description: t.id,
              icon: <PriorityGlyph priority={t.priority} size={12} />,
            })),
          ]}
          trigger={
            <button
              type="button"
              className="flex w-full items-center gap-2 rounded-md border border-[var(--border)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-left text-[12px] text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors"
            >
              {activeTask ? (
                <>
                  <PriorityGlyph priority={activeTask.priority} size={12} className="shrink-0" />
                  <span className="font-mono-id text-[10.5px] text-[var(--text-tertiary)] shrink-0">
                    {activeTask.id}
                  </span>
                  <span className="truncate font-medium">{activeTask.title}</span>
                </>
              ) : (
                <span className="text-[var(--text-tertiary)]">Pick a task to lock in on...</span>
              )}
            </button>
          }
        />
      </div>

      {/* Daily Study Goal Dots */}
      <div className="mt-3 flex items-center justify-between gap-2 pt-1 text-[11.5px]">
        <div className="flex items-center gap-1.5">
          {Array.from({ length: Math.min(8, dailyGoal) }).map((_, idx) => {
            const filled = idx < sessionsToday;
            return (
              <span
                key={idx}
                className="h-2 w-2 rounded-full transition-all duration-300"
                style={{
                  backgroundColor: filled ? 'var(--accent)' : 'var(--bg-subtle)',
                  boxShadow: filled ? '0 0 0 1px var(--accent-ring)' : 'inset 0 0 0 1px var(--border)',
                }}
              />
            );
          })}
          <span className="tabular-nums ml-1 text-[var(--text-secondary)]">
            <span className="font-semibold text-[var(--text-primary)]">{sessionsToday}</span>/{dailyGoal} today
          </span>
          <span className="text-[var(--text-muted)]">·</span>
          <span className="tabular-nums text-[var(--text-tertiary)]">{minutesToday}m</span>
        </div>

        <div className="flex items-center gap-0.5">
          <button
            type="button"
            onClick={() => onChangeGoal(Math.max(1, dailyGoal - 1))}
            aria-label="Decrease daily goal"
            className="inline-flex h-5 w-5 items-center justify-center rounded border border-[var(--border)] bg-[var(--bg-surface)] text-[var(--text-tertiary)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            <Minus className="h-2.5 w-2.5" />
          </button>
          <button
            type="button"
            onClick={() => onChangeGoal(Math.min(8, dailyGoal + 1))}
            aria-label="Increase daily goal"
            className="inline-flex h-5 w-5 items-center justify-center rounded border border-[var(--border)] bg-[var(--bg-surface)] text-[var(--text-tertiary)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            <Plus className="h-2.5 w-2.5" />
          </button>
        </div>
      </div>
    </section>
  );
}

