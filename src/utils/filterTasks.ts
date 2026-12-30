import { FilterState, Task } from '../types';
import { PRIORITY_MAP } from './constants';
import { isOverdue } from './dates';

export function filterAndSortTasks(tasks: Task[], filters: FilterState): Task[] {
  const q = filters.search.trim().toLowerCase();

  const filtered = tasks.filter((t) => {
    if (filters.projectId && t.projectId !== filters.projectId) return false;
    if (filters.priority !== 'all' && t.priority !== filters.priority) return false;
    if (filters.assigneeId === 'unassigned' && t.assigneeId !== null) return false;
    if (filters.assigneeId !== 'all' && filters.assigneeId !== 'unassigned' && t.assigneeId !== filters.assigneeId) {
      return false;
    }
    if (filters.tag !== 'all' && !t.tags.includes(filters.tag)) return false;
    if (filters.onlyOverdue && !isOverdue(t.dueDate, t.status === 'done')) return false;
    if (q) {
      const hay = `${t.id} ${t.title} ${t.description} ${t.tags.join(' ')}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  return [...filtered].sort((a, b) => {
    switch (filters.sortBy) {
      case 'priority': {
        const diff = PRIORITY_MAP[a.priority].rank - PRIORITY_MAP[b.priority].rank;
        return diff !== 0 ? diff : a.order - b.order;
      }
      case 'dueDate': {
        if (!a.dueDate && !b.dueDate) return a.order - b.order;
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;
        return a.dueDate.localeCompare(b.dueDate);
      }
      case 'updated':
        return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
      case 'title':
        return a.title.localeCompare(b.title);
      case 'manual':
      default:
        return a.order - b.order;
    }
  });
}

