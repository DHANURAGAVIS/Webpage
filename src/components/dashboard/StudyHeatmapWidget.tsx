import { useMemo, useState } from 'react';
import { Flame, Trophy, Clock } from 'lucide-react';
import { addDays, toISODate } from '../../utils/dates';
import { computeStreak, StudyDayLog } from '../../utils/studentStorage';

interface StudyHeatmapWidgetProps {
  history: Record<string, StudyDayLog>;
  bestStreak: number;
}

export function StudyHeatmapWidget({ history, bestStreak }: StudyHeatmapWidgetProps) {
  const [hovered, setHovered] = useState<{ iso: string; log: StudyDayLog; label: string } | null>(null);

  const { weeks, totalMinutes, totalSessions, streak } = useMemo(() => {
    const today = new Date();
    const list: { iso: string; log: StudyDayLog; label: string; isToday: boolean }[] = [];
    let mins = 0;
    let sess = 0;
    const todayISO = toISODate(today);

    for (let i = 83; i >= 0; i--) {
      const date = addDays(today, -i);
      const iso = toISODate(date);
      const log = history[iso] ?? { minutes: 0, sessions: 0, tasksDone: 0 };
      mins += log.minutes;
      sess += log.sessions;
      list.push({
        iso,
        log,
        isToday: iso === todayISO,
        label: date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }),
      });
    }

    const grouped: typeof list[] = [];
    for (let w = 0; w < 12; w++) {
      grouped.push(list.slice(w * 7, w * 7 + 7));
    }

    return {
      weeks: grouped,
      totalMinutes: mins,
      totalSessions: sess,
      streak: computeStreak(history),
    };
  }, [history]);

  const effectiveBest = Math.max(bestStreak, streak);

  const getCellStyle = (log: StudyDayLog) => {
    const score = log.sessions + log.tasksDone * 0.5;
    if (score === 0) return { backgroundColor: 'var(--bg-subtle)' };
    if (score < 1.5) return { backgroundColor: 'rgba(99, 102, 241, 0.25)' };
    if (score < 2.8) return { backgroundColor: 'rgba(99, 102, 241, 0.48)' };
    if (score < 4) return { backgroundColor: 'rgba(99, 102, 241, 0.72)' };
    return { backgroundColor: 'var(--accent)' };
  };

  return (
    <section className="tf-card rounded-xl p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-[13.5px] font-semibold text-[var(--text-primary)]">
            Study consistency
          </h3>
          <p className="mt-0.5 text-[11.5px] text-[var(--text-tertiary)]">
            {hovered ? (
              <span className="text-[var(--text-primary)] font-medium">
                {hovered.label} · {hovered.log.sessions} sessions · {hovered.log.minutes}m · {hovered.log.tasksDone} done
              </span>
            ) : (
              'Last 12 weeks · Complete a task or focus session to light up today'
            )}
          </p>
        </div>

        <div className="flex items-center gap-3 text-[11.5px]">
          <span className="inline-flex items-center gap-1 font-medium text-[var(--text-primary)] tabular-nums">
            <Flame className="h-3.5 w-3.5 text-orange-500" />
            {streak}d streak
          </span>
          <span className="hidden sm:inline-flex items-center gap-1 text-[var(--text-tertiary)] tabular-nums">
            <Trophy className="h-3.5 w-3.5 text-amber-500" />
            Best {effectiveBest}d
          </span>
          <span className="inline-flex items-center gap-1 text-[var(--text-tertiary)] tabular-nums">
            <Clock className="h-3.5 w-3.5 text-[var(--accent)]" />
            {(totalMinutes / 60).toFixed(1)}h
          </span>
        </div>
      </div>

      {/* 12x7 Heatmap grid */}
      <div className="mt-4 overflow-x-auto pb-1">
        <div className="inline-flex min-w-full justify-between gap-1.5">
          {weeks.map((week, wIdx) => (
            <div key={wIdx} className="flex flex-1 flex-col gap-1.5 min-w-[14px]">
              {week.map((day) => (
                <button
                  key={day.iso}
                  type="button"
                  onMouseEnter={() => setHovered({ iso: day.iso, log: day.log, label: day.label })}
                  onMouseLeave={() => setHovered(null)}
                  onFocus={() => setHovered({ iso: day.iso, log: day.log, label: day.label })}
                  onBlur={() => setHovered(null)}
                  aria-label={`${day.label}: ${day.log.sessions} sessions, ${day.log.minutes} minutes`}
                  style={getCellStyle(day.log)}
                  className={`aspect-square w-full rounded-[4px] transition-transform duration-150 hover:scale-125 focus:scale-125 cursor-pointer ${
                    day.isToday ? 'ring-1.5 ring-[var(--text-primary)] ring-offset-1 ring-offset-[var(--bg-surface)]' : ''
                  }`}
                />
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Bottom Legend */}
      <div className="mt-2.5 flex items-center justify-between text-[11px] text-[var(--text-tertiary)]">
        <span className="tabular-nums">{totalSessions} focus blocks logged</span>
        <div className="flex items-center gap-1.5">
          <span>Less</span>
          {[
            'var(--bg-subtle)',
            'rgba(99, 102, 241, 0.25)',
            'rgba(99, 102, 241, 0.48)',
            'rgba(99, 102, 241, 0.72)',
            'var(--accent)',
          ].map((bg, i) => (
            <span
              key={i}
              style={{ backgroundColor: bg }}
              className="h-2.5 w-2.5 rounded-[2px]"
            />
          ))}
          <span>More</span>
        </div>
      </div>
    </section>
  );
}

