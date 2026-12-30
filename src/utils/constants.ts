import { TaskPriority, TaskStatus } from '../types';

export interface StatusMeta {
  id: TaskStatus;
  label: string;
  shortLabel: string;
  color: string;
  wipLimit?: number;
}

export const STATUSES: StatusMeta[] = [
  { id: 'backlog', label: 'Backlog', shortLabel: 'Backlog', color: '#737a8c' },
  { id: 'todo', label: 'Todo', shortLabel: 'Todo', color: '#64748b', wipLimit: 8 },
  { id: 'in_progress', label: 'In Progress', shortLabel: 'Active', color: '#6366f1', wipLimit: 5 },
  { id: 'in_review', label: 'In Review', shortLabel: 'Review', color: '#d97706', wipLimit: 4 },
  { id: 'done', label: 'Done', shortLabel: 'Done', color: '#10b981' },
];

export const STATUS_MAP: Record<TaskStatus, StatusMeta> = Object.fromEntries(
  STATUSES.map((s) => [s.id, s])
) as Record<TaskStatus, StatusMeta>;

export interface PriorityMeta {
  id: TaskPriority;
  label: string;
  color: string;
  rank: number;
}

export const PRIORITIES: PriorityMeta[] = [
  { id: 'urgent', label: 'Urgent', color: '#ef4444', rank: 0 },
  { id: 'high', label: 'High', color: '#f97316', rank: 1 },
  { id: 'medium', label: 'Medium', color: '#eab308', rank: 2 },
  { id: 'low', label: 'Low', color: '#737a8c', rank: 3 },
];

export const PRIORITY_MAP: Record<TaskPriority, PriorityMeta> = Object.fromEntries(
  PRIORITIES.map((p) => [p.id, p])
) as Record<TaskPriority, PriorityMeta>;

export interface TagStyle {
  label: string;
  bgLight: string;
  textLight: string;
  bgDark: string;
  textDark: string;
  dot: string;
}

export const TAG_STYLES: Record<string, TagStyle> = {
  Design: {
    label: 'Design',
    bgLight: 'rgba(124, 58, 237, 0.08)',
    textLight: '#6d28d9',
    bgDark: 'rgba(167, 139, 250, 0.14)',
    textDark: '#c4b5fd',
    dot: '#8b5cf6',
  },
  Frontend: {
    label: 'Frontend',
    bgLight: 'rgba(37, 99, 235, 0.08)',
    textLight: '#1d4ed8',
    bgDark: 'rgba(96, 165, 250, 0.14)',
    textDark: '#93c5fd',
    dot: '#3b82f6',
  },
  Backend: {
    label: 'Backend',
    bgLight: 'rgba(13, 148, 136, 0.08)',
    textLight: '#0f766e',
    bgDark: 'rgba(45, 212, 191, 0.14)',
    textDark: '#5eead4',
    dot: '#14b8a6',
  },
  Performance: {
    label: 'Performance',
    bgLight: 'rgba(217, 119, 6, 0.09)',
    textLight: '#b45309',
    bgDark: 'rgba(251, 191, 36, 0.14)',
    textDark: '#fcd34d',
    dot: '#f59e0b',
  },
  Bug: {
    label: 'Bug',
    bgLight: 'rgba(220, 38, 38, 0.08)',
    textLight: '#b91c1c',
    bgDark: 'rgba(248, 113, 113, 0.14)',
    textDark: '#fca5a5',
    dot: '#ef4444',
  },
  Research: {
    label: 'Research',
    bgLight: 'rgba(71, 85, 105, 0.09)',
    textLight: '#334155',
    bgDark: 'rgba(148, 163, 184, 0.14)',
    textDark: '#cbd5e1',
    dot: '#64748b',
  },
  Security: {
    label: 'Security',
    bgLight: 'rgba(190, 18, 60, 0.08)',
    textLight: '#9f1239',
    bgDark: 'rgba(251, 113, 133, 0.14)',
    textDark: '#fda4af',
    dot: '#f43f5e',
  },
  Docs: {
    label: 'Docs',
    bgLight: 'rgba(5, 150, 105, 0.08)',
    textLight: '#047857',
    bgDark: 'rgba(52, 211, 153, 0.14)',
    textDark: '#6ee7b7',
    dot: '#10b981',
  },
};

export const ALL_TAGS = Object.keys(TAG_STYLES);

export const PROJECT_COLORS = [
  '#6366f1',
  '#0ea5e9',
  '#10b981',
  '#f59e0b',
  '#ec4899',
  '#8b5cf6',
  '#14b8a6',
  '#f97316',
];

