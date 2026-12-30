import { useMemo, useState } from 'react';
import {
  Check,
  CornerDownLeft,
  Play,
  Shuffle,
  Sparkles,
  StickyNote,
} from 'lucide-react';
import { Project, Task } from '../../types';
import { EnergyLevel } from '../../utils/studentStorage';
import { formatDueDate, isOverdue } from '../../utils/dates';
import { PRIORITY_MAP } from '../../utils/constants';
import { PriorityGlyph } from '../ui/Glyphs';

interface SmartNextPickerProps {
  openTasks: Task[];
  projects: Project[];
  energy: EnergyLevel;
  onStartFocus: (taskId: string) => void;
  onComplete: (taskId: string) => void;
  onOpenTask: (taskId: string) => void;
}

const ENERGY_REASON: Record<EnergyLevel, string> = {
  high: 'Deep work match · High impact task',
  steady: 'Balanced pick · Due soon & manageable',
  light: 'Quick win · Low-effort momentum builder',
};

export function SmartNextPicker({
  openTasks,
  projects,
  energy,
  onStartFocus,
  onComplete,
  onOpenTask,
}: SmartNextPickerProps) {
  const [shuffleIdx, setShuffleIdx] = useState(0);

  const ranked = useMemo(() => {
    return [...openTasks].sort((a, b) => {
      const aOver = isOverdue(a.dueDate, false) ? 1 : 0;
      const bOver = isOverdue(b.dueDate, false) ? 1 : 0;

      if (energy === 'light') {
        const estDiff = (a.estimate ?? 2) - (b.estimate ?? 2);
        if (estDiff !== 0) return estDiff;
        return PRIORITY_MAP[b.priority].rank - PRIORITY_MAP[a.priority].rank;
      }

      if (energy === 'high') {
        if (aOver !== bOver) return bOver - aOver;
        const pDiff = PRIORITY_MAP[a.priority].rank - PRIORITY_MAP[b.priority].rank;
        if (pDiff !== 0) return pDiff;
        return (b.estimate ?? 2) - (a.estimate ?? 2);
      }

      // steady
      if (aOver !== bOver) return bOver - aOver;
      if (a.dueDate && b.dueDate) {
        const dDiff = a.dueDate.localeCompare(b.dueDate);
        if (dDiff !== 0) return dDiff;
      }
      return PRIORITY_MAP[a.priority].rank - PRIORITY_MAP[b.priority].rank;
    });
  }, [openTasks, energy]);

  const pick = ranked.length > 0 ? ranked[shuffleIdx % ranked.length] : null;
  const project = pick ? projects.find((p) => p.id === pick.projectId) : null;

  return (
    <section className="tf-card relative overflow-hidden rounded-xl p-4 sm:p-5">
      {/* Subtle accent top hairline */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-[2px]"
        style={{ background: 'linear-gradient(90deg, var(--accent), transparent 80%)' }}
      />

      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <Sparkles className="h-3.5 w-3.5 text-[var(--accent)]" />
          <h3 className="text-[13px] font-semibold text-[var(--text-primary)]">Up next for you</h3>
        </div>
        {ranked.length > 1 && (
          <button
            type="button"
            onClick={() => setShuffleIdx((i) => (i + 1) % ranked.length)}
            title="Suggest another task"
            className="inline-flex h-6 items-center gap-1 rounded-md px-2 text-[11px] font-medium text-[var(--text-tertiary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
          >
            <Shuffle className="h-3 w-3" />
            Shuffle
          </button>
        )}
      </div>

      {!pick ? (
        <div className="mt-4 rounded-lg border border-dashed border-[var(--border)] px-4 py-6 text-center text-[12.5px] text-[var(--text-tertiary)]">
          Every open task is done. Nice work!
        </div>
      ) : (
        <div className="mt-3">
          <div className="text-[11px] font-medium text-[var(--accent-text)]">
            {ENERGY_REASON[energy]}
          </div>

          <button
            type="button"
            onClick={() => onOpenTask(pick.id)}
            className="mt-1.5 block w-full text-left group cursor-pointer"
          >
            <h4 className="text-[15px] font-semibold leading-snug tracking-[-0.015em] text-[var(--text-primary)] group-hover:text-[var(--accent-text)] transition-colors line-clamp-2">
              {pick.title}
            </h4>
          </button>

          <div className="mt-2.5 flex flex-wrap items-center gap-2 text-[11.5px] text-[var(--text-tertiary)]">
            <span className="inline-flex items-center gap-1">
              <PriorityGlyph priority={pick.priority} size={12} />
              <span className="capitalize">{pick.priority}</span>
            </span>
            <span className="font-mono-id">{pick.id}</span>
            {project && (
              <span className="inline-flex items-center gap-1">
                <span style={{ backgroundColor: project.color }} className="h-1.5 w-1.5 rounded-full" />
                {project.name}
              </span>
            )}
            {pick.dueDate && (
              <span
                className={`tabular-nums font-medium ${
                  isOverdue(pick.dueDate, false) ? 'text-[var(--danger)]' : 'text-[var(--text-secondary)]'
                }`}
              >
                · Due {formatDueDate(pick.dueDate)}
              </span>
            )}
            {pick.estimate !== undefined && (
              <span className="tabular-nums rounded bg-[var(--bg-subtle)] px-1.5 py-[1px] text-[10.5px]">
                {pick.estimate}p
              </span>
            )}
          </div>

          <div className="mt-4 flex items-center gap-2">
            <button
              type="button"
              onClick={() => onStartFocus(pick.id)}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[var(--accent)] px-3 text-[12px] font-semibold text-white hover:bg-[var(--accent-hover)] transition-colors cursor-pointer"
            >
              <Play className="h-3 w-3 fill-current" />
              Start 25m focus
            </button>
            <button
              type="button"
              onClick={() => {
                onComplete(pick.id);
                setShuffleIdx(0);
              }}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--bg-surface)] px-3 text-[12px] font-medium text-[var(--text-primary)] hover:border-[var(--success)]/50 hover:bg-[var(--success-subtle)] hover:text-[var(--success)] transition-colors cursor-pointer"
            >
              <Check className="h-3.5 w-3.5" />
              Mark done
            </button>
          </div>
        </div>
      )}
    </section>
  );
}

interface ScratchpadWidgetProps {
  value: string;
  onChange: (next: string) => void;
  onConvertLineToTask: (line: string) => void;
}

export function ScratchpadWidget({ value, onChange, onConvertLineToTask }: ScratchpadWidgetProps) {
  const firstLine = useMemo(() => {
    const clean = value
      .split('\n')
      .map((l) => l.replace(/^[-*•]\s*/, '').trim())
      .find((l) => l.length > 0);
    return clean ?? '';
  }, [value]);

  const wordCount = value.trim() ? value.trim().split(/\s+/).length : 0;

  return (
    <section className="tf-card flex flex-col rounded-xl p-4 sm:p-5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <StickyNote className="h-3.5 w-3.5 text-[var(--warning)]" />
          <h3 className="text-[13px] font-semibold text-[var(--text-primary)]">Study scratchpad</h3>
        </div>
        <span className="tabular-nums text-[10.5px] text-[var(--text-muted)]">
          Auto-saved · {wordCount}w
        </span>
      </div>

      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows={4}
        placeholder="Jot down formulas, reminders, quiz topics, or links..."
        aria-label="Study scratchpad"
        className="mt-2.5 w-full flex-1 resize-none rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-app)]/65 p-2.5 text-[12.5px] leading-relaxed text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:bg-[var(--bg-surface)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-ring)] transition-colors"
      />

      <div className="mt-2 flex items-center justify-between gap-2">
        <span className="text-[11px] text-[var(--text-tertiary)] truncate">
          Quickly turn your top note into a task
        </span>
        <button
          type="button"
          disabled={!firstLine}
          onClick={() => {
            if (!firstLine) return;
            onConvertLineToTask(firstLine);
          }}
          className="inline-flex h-6 shrink-0 items-center gap-1 rounded-md border border-[var(--border)] bg-[var(--bg-surface)] px-2 text-[11px] font-medium text-[var(--text-secondary)] hover:border-[var(--accent)]/45 hover:text-[var(--accent-text)] disabled:opacity-40 transition-colors cursor-pointer"
        >
          <CornerDownLeft className="h-3 w-3" />
          Add task
        </button>
      </div>
    </section>
  );
}

