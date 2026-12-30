import { addDays, toISODate } from './dates';

export type EnergyLevel = 'high' | 'steady' | 'light';

export interface StudyDayLog {
  minutes: number;
  sessions: number;
  tasksDone: number;
}

export interface StudentDashboardState {
  dailyGoalSessions: number;
  energy: EnergyLevel;
  scratchpad: string;
  history: Record<string, StudyDayLog>; // YYYY-MM-DD -> log
  bestStreak: number;
}

const STUDENT_KEY = 'taskflow_student_v1';

function buildSeedHistory(): Record<string, StudyDayLog> {
  const history: Record<string, StudyDayLog> = {};
  const today = new Date();
  // Deterministic realistic 12-week student study rhythm (higher mid-week, lighter weekends)
  const pattern = [
    0, 2, 3, 1, 2, 4, 1, 0, 3, 2, 2, 3, 4, 2,
    1, 0, 2, 3, 3, 2, 1, 2, 4, 3, 2, 3, 1, 0,
    2, 3, 4, 2, 3, 2, 1, 0, 1, 2, 3, 4, 3, 2,
    1, 2, 3, 2, 4, 3, 1, 2, 3, 4, 2, 3, 2, 1,
    2, 1, 3, 4, 3, 2, 2, 0, 2, 3, 4, 3, 2, 3,
    1, 2, 3, 2, 4, 3, 2, 2, 3, 2, 3, 4, 2, 2,
  ];

  for (let i = 83; i >= 0; i--) {
    const date = addDays(today, -i);
    const iso = toISODate(date);
    const sessions = pattern[83 - i] ?? 0;
    history[iso] = {
      sessions,
      minutes: sessions * 25,
      tasksDone: Math.max(0, Math.min(sessions + (i % 3 === 0 ? 1 : 0), 5)),
    };
  }
  return history;
}

export function loadStudentState(): StudentDashboardState {
  const fallback: StudentDashboardState = {
    dailyGoalSessions: 4,
    energy: 'steady',
    scratchpad:
      '- Review Ch. 4 OS scheduling notes before Friday quiz\n- Ask study group about API latency benchmark\n- Draft 2 slide mockups for design critique',
    history: buildSeedHistory(),
    bestStreak: 11,
  };

  try {
    const raw = localStorage.getItem(STUDENT_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<StudentDashboardState>;
    return {
      ...fallback,
      ...parsed,
      history: { ...fallback.history, ...(parsed.history ?? {}) },
    };
  } catch {
    return fallback;
  }
}

export function saveStudentState(state: StudentDashboardState) {
  try {
    localStorage.setItem(STUDENT_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota errors
  }
}

export function computeStreak(history: Record<string, StudyDayLog>): number {
  const today = new Date();
  let streak = 0;
  for (let i = 0; i < 90; i++) {
    const iso = toISODate(addDays(today, -i));
    const entry = history[iso];
    const active = entry && (entry.sessions > 0 || entry.tasksDone > 0 || entry.minutes > 0);
    if (active) {
      streak++;
    } else if (i === 0) {
      // Allow today to still be in progress without breaking yesterday's streak
      continue;
    } else {
      break;
    }
  }
  return streak;
}

