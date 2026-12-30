import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityEvent,
  AppSettings,
  AppState,
  FilterState,
  Member,
  Project,
  Task,
  TaskPriority,
  TaskStatus,
  ToastItem,
  ViewId,
} from '../types';
import { createSeedState } from '../data/seed';
import { STATUS_MAP } from '../utils/constants';

const STORAGE_KEY = 'taskflow_state_v1';

const DEFAULT_FILTERS: FilterState = {
  search: '',
  projectId: null,
  priority: 'all',
  assigneeId: 'all',
  tag: 'all',
  onlyOverdue: false,
  sortBy: 'manual',
};

function loadInitialState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const seed = createSeedState();
    const lightDefaultApplied = localStorage.getItem('taskflow_light_default_applied') === '1';

    if (!raw) {
      localStorage.setItem('taskflow_light_default_applied', '1');
      return seed;
    }

    const parsed = JSON.parse(raw) as Partial<AppState>;
    if (!parsed || !Array.isArray(parsed.tasks) || !Array.isArray(parsed.projects)) {
      localStorage.setItem('taskflow_light_default_applied', '1');
      return seed;
    }

    const mergedSettings = { ...seed.settings, ...(parsed.settings ?? {}) };
    if (!lightDefaultApplied) {
      mergedSettings.theme = 'light';
      localStorage.setItem('taskflow_light_default_applied', '1');
    }

    return {
      ...seed,
      ...parsed,
      settings: mergedSettings,
      collapsedColumns: Array.isArray(parsed.collapsedColumns) ? parsed.collapsedColumns : [],
    };
  } catch {
    return createSeedState();
  }
}

export interface CreateTaskInput {
  title: string;
  description?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  projectId?: string;
  assigneeId?: string | null;
  tags?: string[];
  dueDate?: string | null;
  estimate?: number;
}

interface TaskFlowContextValue {
  state: AppState;
  activeView: ViewId;
  setActiveView: (view: ViewId) => void;
  filters: FilterState;
  setFilters: React.Dispatch<React.SetStateAction<FilterState>>;
  resetFilters: () => void;
  activeFilterCount: number;
  selectedTaskId: string | null;
  setSelectedTaskId: (id: string | null) => void;
  createTaskModalOpen: boolean;
  createTaskDefaults: Partial<CreateTaskInput>;
  openCreateTask: (defaults?: Partial<CreateTaskInput>) => void;
  closeCreateTask: () => void;
  commandPaletteOpen: boolean;
  setCommandPaletteOpen: React.Dispatch<React.SetStateAction<boolean>>;
  createProjectModalOpen: boolean;
  setCreateProjectModalOpen: React.Dispatch<React.SetStateAction<boolean>>;
  shortcutsModalOpen: boolean;
  setShortcutsModalOpen: React.Dispatch<React.SetStateAction<boolean>>;
  mobileSidebarOpen: boolean;
  setMobileSidebarOpen: React.Dispatch<React.SetStateAction<boolean>>;
  resolvedTheme: 'light' | 'dark';
  toasts: ToastItem[];
  dismissToast: (id: string) => void;
  notify: (toast: Omit<ToastItem, 'id'>) => void;

  // Task CRUD
  createTask: (input: CreateTaskInput) => Task;
  updateTask: (taskId: string, patch: Partial<Task>, silent?: boolean) => void;
  deleteTask: (taskId: string) => void;
  duplicateTask: (taskId: string) => Task | null;
  moveTask: (taskId: string, targetStatus: TaskStatus, targetIndex?: number) => void;
  reorderColumn: (status: TaskStatus, orderedIds: string[]) => void;
  bulkUpdateTasks: (ids: string[], patch: Partial<Task>) => void;
  bulkDeleteTasks: (ids: string[]) => void;

  // Subtasks & comments
  addSubtask: (taskId: string, title: string) => void;
  toggleSubtask: (taskId: string, subtaskId: string) => void;
  deleteSubtask: (taskId: string, subtaskId: string) => void;
  addComment: (taskId: string, text: string) => void;

  // Columns
  toggleColumnCollapse: (status: TaskStatus) => void;

  // Projects & Members
  createProject: (input: { name: string; key: string; description: string; color: string; leadId: string }) => Project;
  deleteProject: (projectId: string) => void;
  addMember: (input: { name: string; email: string; role: string; color: string }) => Member;

  // Inbox
  markInboxRead: (id: string, read?: boolean) => void;
  markAllInboxRead: () => void;
  archiveInboxItem: (id: string) => void;
  unreadInboxCount: number;

  // Settings & Data
  updateSettings: (patch: Partial<AppSettings>) => void;
  toggleTheme: () => void;
  exportData: () => string;
  importData: (json: string) => { ok: boolean; error?: string };
  resetDemoData: () => void;
}

const TaskFlowContext = createContext<TaskFlowContextValue | null>(null);

export function TaskFlowProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState>(loadInitialState);
  const [activeView, setActiveView] = useState<ViewId>('overview');
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [createTaskModalOpen, setCreateTaskModalOpen] = useState(false);
  const [createTaskDefaults, setCreateTaskDefaults] = useState<Partial<CreateTaskInput>>({});
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [createProjectModalOpen, setCreateProjectModalOpen] = useState(false);
  const [shortcutsModalOpen, setShortcutsModalOpen] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [systemDark, setSystemDark] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(prefers-color-scheme: dark)').matches : false
  );

  const toastTimers = useRef<Map<string, number>>(new Map());

  // Persist state
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors
    }
  }, [state]);

  // Listen to OS theme preference
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = (e: MediaQueryListEvent) => setSystemDark(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const resolvedTheme: 'light' | 'dark' =
    state.settings.theme === 'system' ? (systemDark ? 'dark' : 'light') : state.settings.theme;

  useEffect(() => {
    document.documentElement.classList.toggle('dark', resolvedTheme === 'dark');
    document.documentElement.dataset.theme = resolvedTheme;
  }, [resolvedTheme]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
    const timer = toastTimers.current.get(id);
    if (timer) {
      window.clearTimeout(timer);
      toastTimers.current.delete(id);
    }
  }, []);

  const notify = useCallback(
    (toast: Omit<ToastItem, 'id'>) => {
      const id = `t-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-3), { ...toast, id }]);
      const timer = window.setTimeout(() => {
        dismissToast(id);
      }, toast.undoAction ? 5200 : 3200);
      toastTimers.current.set(id, timer);
    },
    [dismissToast]
  );

  const pushActivity = (prev: AppState, action: string, task?: { id: string; title: string }): ActivityEvent[] => {
    const event: ActivityEvent = {
      id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      actorId: prev.settings.currentUserId,
      action,
      taskId: task?.id,
      taskTitle: task?.title,
      createdAt: new Date().toISOString(),
    };
    return [event, ...prev.activity].slice(0, 40);
  };

  const openCreateTask = useCallback((defaults: Partial<CreateTaskInput> = {}) => {
    setCreateTaskDefaults(defaults);
    setCreateTaskModalOpen(true);
  }, []);

  const closeCreateTask = useCallback(() => {
    setCreateTaskModalOpen(false);
    setCreateTaskDefaults({});
  }, []);

  const createTask = useCallback(
    (input: CreateTaskInput): Task => {
      const nowIso = new Date().toISOString();
      const status = input.status ?? 'todo';
      const colTasks = state.tasks.filter((t) => t.status === status);
      const task: Task = {
        id: `TF-${state.nextTaskNumber}`,
        title: input.title.trim(),
        description: input.description?.trim() ?? '',
        status,
        priority: input.priority ?? 'medium',
        projectId: input.projectId ?? state.projects[0]?.id ?? 'proj-platform',
        assigneeId: input.assigneeId !== undefined ? input.assigneeId : state.settings.currentUserId,
        tags: input.tags ?? [],
        dueDate: input.dueDate ?? null,
        estimate: input.estimate,
        subtasks: [],
        comments: [],
        createdAt: nowIso,
        updatedAt: nowIso,
        order: colTasks.length,
      };
      setState((prev) => ({
        ...prev,
        tasks: [...prev.tasks, task],
        nextTaskNumber: Math.max(prev.nextTaskNumber, state.nextTaskNumber) + 1,
        activity: pushActivity(prev, `created in ${STATUS_MAP[status].label}`, task),
      }));
      notify({
        title: `Task ${task.id} created`,
        description: task.title,
        tone: 'success',
      });
      return task;
    },
    [state.tasks, state.nextTaskNumber, state.projects, state.settings.currentUserId, notify]
  );

  const updateTask = useCallback((taskId: string, patch: Partial<Task>, silent = false) => {
    setState((prev) => {
      const target = prev.tasks.find((t) => t.id === taskId);
      if (!target) return prev;
      const updated: Task = { ...target, ...patch, updatedAt: new Date().toISOString() };
      const tasks = prev.tasks.map((t) => (t.id === taskId ? updated : t));
      let activity = prev.activity;
      if (!silent && patch.status && patch.status !== target.status) {
        activity = pushActivity(prev, `moved to ${STATUS_MAP[patch.status].label}`, updated);
      } else if (!silent && patch.priority && patch.priority !== target.priority) {
        activity = pushActivity(prev, `set priority to ${patch.priority} on`, updated);
      }
      return { ...prev, tasks, activity };
    });
  }, []);

  const deleteTask = useCallback(
    (taskId: string) => {
      const snapshot = state.tasks.find((t) => t.id === taskId);
      if (!snapshot) return;
      setState((prev) => ({
        ...prev,
        tasks: prev.tasks.filter((t) => t.id !== taskId),
        activity: pushActivity(prev, 'deleted', snapshot),
      }));
      if (selectedTaskId === taskId) setSelectedTaskId(null);
      notify({
        title: `Deleted ${snapshot.id}`,
        description: snapshot.title,
        tone: 'danger',
        undoAction: () => {
          setState((prev) => ({
            ...prev,
            tasks: [...prev.tasks, snapshot],
          }));
        },
      });
    },
    [state.tasks, selectedTaskId, notify]
  );

  const duplicateTask = useCallback(
    (taskId: string): Task | null => {
      const source = state.tasks.find((t) => t.id === taskId);
      if (!source) return null;
      const nowIso = new Date().toISOString();
      const colTasks = state.tasks.filter((t) => t.status === source.status);
      const copy: Task = {
        ...source,
        id: `TF-${state.nextTaskNumber}`,
        title: `${source.title} (Copy)`,
        comments: [],
        subtasks: source.subtasks.map((st, idx) => ({
          ...st,
          id: `st-${Date.now()}-${idx}`,
          completed: false,
        })),
        order: colTasks.length,
        createdAt: nowIso,
        updatedAt: nowIso,
      };
      setState((prev) => ({
        ...prev,
        tasks: [...prev.tasks, copy],
        nextTaskNumber: Math.max(prev.nextTaskNumber, state.nextTaskNumber) + 1,
        activity: pushActivity(prev, 'duplicated', copy),
      }));
      notify({ title: `Duplicated as ${copy.id}`, tone: 'success' });
      return copy;
    },
    [state.tasks, state.nextTaskNumber, notify]
  );

  const moveTask = useCallback(
    (taskId: string, targetStatus: TaskStatus, targetIndex?: number) => {
      const prevTask = state.tasks.find((t) => t.id === taskId);
      if (!prevTask) return;
      const previousStatus = prevTask.status;
      const previousOrder = prevTask.order;

      setState((prev) => {
        const task = prev.tasks.find((t) => t.id === taskId);
        if (!task) return prev;

        const targetCol = prev.tasks
          .filter((t) => t.status === targetStatus && t.id !== taskId)
          .sort((a, b) => a.order - b.order);

        const insertAt =
          targetIndex === undefined ? targetCol.length : Math.max(0, Math.min(targetIndex, targetCol.length));

        const updatedTask: Task = {
          ...task,
          status: targetStatus,
          updatedAt: new Date().toISOString(),
        };

        targetCol.splice(insertAt, 0, updatedTask);
        const reindexedTarget = new Map<string, number>();
        targetCol.forEach((t, idx) => reindexedTarget.set(t.id, idx));

        const oldCol = prev.tasks
          .filter((t) => t.status === task.status && t.id !== taskId)
          .sort((a, b) => a.order - b.order);
        const reindexedOld = new Map<string, number>();
        if (task.status !== targetStatus) {
          oldCol.forEach((t, idx) => reindexedOld.set(t.id, idx));
        }

        const tasks = prev.tasks.map((t) => {
          if (t.id === taskId) {
            return { ...updatedTask, order: reindexedTarget.get(taskId) ?? insertAt };
          }
          if (reindexedTarget.has(t.id)) {
            return { ...t, order: reindexedTarget.get(t.id)! };
          }
          if (reindexedOld.has(t.id)) {
            return { ...t, order: reindexedOld.get(t.id)! };
          }
          return t;
        });

        const activity =
          task.status !== targetStatus
            ? pushActivity(prev, `moved to ${STATUS_MAP[targetStatus].label}`, updatedTask)
            : prev.activity;

        return { ...prev, tasks, activity };
      });

      if (previousStatus !== targetStatus) {
        notify({
          title: `Moved ${taskId} to ${STATUS_MAP[targetStatus].label}`,
          undoAction: () => {
            setState((prev) => ({
              ...prev,
              tasks: prev.tasks.map((t) =>
                t.id === taskId ? { ...t, status: previousStatus, order: previousOrder } : t
              ),
            }));
          },
        });
      }
    },
    [state.tasks, notify]
  );

  const reorderColumn = useCallback((status: TaskStatus, orderedIds: string[]) => {
    setState((prev) => {
      const orderMap = new Map<string, number>();
      orderedIds.forEach((id, idx) => orderMap.set(id, idx));
      return {
        ...prev,
        tasks: prev.tasks.map((t) => {
          if (t.status === status && orderMap.has(t.id)) {
            return { ...t, order: orderMap.get(t.id)! };
          }
          return t;
        }),
      };
    });
  }, []);

  const bulkUpdateTasks = useCallback(
    (ids: string[], patch: Partial<Task>) => {
      const idSet = new Set(ids);
      setState((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) =>
          idSet.has(t.id) ? { ...t, ...patch, updatedAt: new Date().toISOString() } : t
        ),
      }));
      notify({ title: `Updated ${ids.length} task${ids.length === 1 ? '' : 's'}`, tone: 'success' });
    },
    [notify]
  );

  const bulkDeleteTasks = useCallback(
    (ids: string[]) => {
      const idSet = new Set(ids);
      const removed = state.tasks.filter((t) => idSet.has(t.id));
      if (!removed.length) return;
      setState((prev) => ({
        ...prev,
        tasks: prev.tasks.filter((t) => !idSet.has(t.id)),
      }));
      if (selectedTaskId && idSet.has(selectedTaskId)) setSelectedTaskId(null);
      notify({
        title: `Deleted ${removed.length} task${removed.length === 1 ? '' : 's'}`,
        tone: 'danger',
        undoAction: () => {
          setState((prev) => ({ ...prev, tasks: [...prev.tasks, ...removed] }));
        },
      });
    },
    [state.tasks, selectedTaskId, notify]
  );

  const addSubtask = useCallback((taskId: string, title: string) => {
    const clean = title.trim();
    if (!clean) return;
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) =>
        t.id === taskId
          ? {
              ...t,
              updatedAt: new Date().toISOString(),
              subtasks: [
                ...t.subtasks,
                { id: `st-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`, title: clean, completed: false },
              ],
            }
          : t
      ),
    }));
  }, []);

  const toggleSubtask = useCallback((taskId: string, subtaskId: string) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) =>
        t.id === taskId
          ? {
              ...t,
              updatedAt: new Date().toISOString(),
              subtasks: t.subtasks.map((st) =>
                st.id === subtaskId ? { ...st, completed: !st.completed } : st
              ),
            }
          : t
      ),
    }));
  }, []);

  const deleteSubtask = useCallback((taskId: string, subtaskId: string) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) =>
        t.id === taskId
          ? {
              ...t,
              updatedAt: new Date().toISOString(),
              subtasks: t.subtasks.filter((st) => st.id !== subtaskId),
            }
          : t
      ),
    }));
  }, []);

  const addComment = useCallback((taskId: string, text: string) => {
    const clean = text.trim();
    if (!clean) return;
    setState((prev) => {
      const target = prev.tasks.find((t) => t.id === taskId);
      if (!target) return prev;
      const nowIso = new Date().toISOString();
      return {
        ...prev,
        tasks: prev.tasks.map((t) =>
          t.id === taskId
            ? {
                ...t,
                updatedAt: nowIso,
                comments: [
                  ...t.comments,
                  {
                    id: `c-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
                    authorId: prev.settings.currentUserId,
                    text: clean,
                    createdAt: nowIso,
                  },
                ],
              }
            : t
        ),
        activity: pushActivity(prev, 'commented on', target),
      };
    });
  }, []);

  const toggleColumnCollapse = useCallback((status: TaskStatus) => {
    setState((prev) => {
      const exists = prev.collapsedColumns.includes(status);
      return {
        ...prev,
        collapsedColumns: exists
          ? prev.collapsedColumns.filter((s) => s !== status)
          : [...prev.collapsedColumns, status],
      };
    });
  }, []);

  const createProject = useCallback(
    (input: { name: string; key: string; description: string; color: string; leadId: string }): Project => {
      const project: Project = {
        id: `proj-${Date.now()}`,
        name: input.name.trim(),
        key: input.key.trim().toUpperCase().slice(0, 4) || 'PRJ',
        description: input.description.trim(),
        color: input.color,
        leadId: input.leadId,
      };
      setState((prev) => ({
        ...prev,
        projects: [...prev.projects, project],
      }));
      notify({ title: `Project "${project.name}" created`, tone: 'success' });
      return project;
    },
    [notify]
  );

  const deleteProject = useCallback(
    (projectId: string) => {
      setState((prev) => {
        if (prev.projects.length <= 1) return prev;
        const remaining = prev.projects.filter((p) => p.id !== projectId);
        const fallbackId = remaining[0].id;
        return {
          ...prev,
          projects: remaining,
          tasks: prev.tasks.map((t) => (t.projectId === projectId ? { ...t, projectId: fallbackId } : t)),
        };
      });
      setFilters((prev) => (prev.projectId === projectId ? { ...prev, projectId: null } : prev));
      notify({ title: 'Project removed (tasks reassigned)' });
    },
    [notify]
  );

  const addMember = useCallback(
    (input: { name: string; email: string; role: string; color: string }): Member => {
      const parts = input.name.trim().split(/\s+/);
      const initials =
        parts.length >= 2
          ? `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
          : input.name.trim().slice(0, 2).toUpperCase();
      const member: Member = {
        id: `m-${Date.now()}`,
        name: input.name.trim(),
        email: input.email.trim(),
        role: input.role.trim() || 'Contributor',
        initials,
        color: input.color,
      };
      setState((prev) => ({ ...prev, members: [...prev.members, member] }));
      notify({ title: `Invited ${member.name}`, tone: 'success' });
      return member;
    },
    [notify]
  );

  const markInboxRead = useCallback((id: string, read = true) => {
    setState((prev) => ({
      ...prev,
      inbox: prev.inbox.map((item) => (item.id === id ? { ...item, read } : item)),
    }));
  }, []);

  const markAllInboxRead = useCallback(() => {
    setState((prev) => ({
      ...prev,
      inbox: prev.inbox.map((item) => ({ ...item, read: true })),
    }));
    notify({ title: 'All notifications marked read' });
  }, [notify]);

  const archiveInboxItem = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      inbox: prev.inbox.map((item) => (item.id === id ? { ...item, archived: true, read: true } : item)),
    }));
  }, []);

  const updateSettings = useCallback((patch: Partial<AppSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
  }, []);

  const toggleTheme = useCallback(() => {
    setState((prev) => {
      const next = resolvedTheme === 'dark' ? 'light' : 'dark';
      return { ...prev, settings: { ...prev.settings, theme: next } };
    });
  }, [resolvedTheme]);

  const exportData = useCallback(() => JSON.stringify(state, null, 2), [state]);

  const importData = useCallback(
    (json: string): { ok: boolean; error?: string } => {
      try {
        const parsed = JSON.parse(json) as Partial<AppState>;
        if (!Array.isArray(parsed.tasks) || !Array.isArray(parsed.projects)) {
          return { ok: false, error: 'Invalid TaskFlow backup schema.' };
        }
        const seed = createSeedState();
        setState({
          ...seed,
          ...parsed,
          settings: { ...seed.settings, ...(parsed.settings ?? {}) },
        });
        notify({ title: 'Workspace data restored', tone: 'success' });
        return { ok: true };
      } catch {
        return { ok: false, error: 'Could not parse JSON file.' };
      }
    },
    [notify]
  );

  const resetDemoData = useCallback(() => {
    const seed = createSeedState();
    setState((prev) => ({
      ...seed,
      settings: { ...seed.settings, theme: prev.settings.theme },
    }));
    setFilters(DEFAULT_FILTERS);
    setSelectedTaskId(null);
    notify({ title: 'Workspace reset to demo data' });
  }, [notify]);

  const resetFilters = useCallback(() => setFilters(DEFAULT_FILTERS), []);

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (filters.search.trim()) count++;
    if (filters.projectId) count++;
    if (filters.priority !== 'all') count++;
    if (filters.assigneeId !== 'all') count++;
    if (filters.tag !== 'all') count++;
    if (filters.onlyOverdue) count++;
    return count;
  }, [filters]);

  const unreadInboxCount = useMemo(
    () => state.inbox.filter((i) => !i.archived && !i.read).length,
    [state.inbox]
  );

  // Global keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const inInput =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandPaletteOpen((open) => !open);
        return;
      }

      if (e.key === 'Escape') {
        if (commandPaletteOpen) {
          setCommandPaletteOpen(false);
        } else if (shortcutsModalOpen) {
          setShortcutsModalOpen(false);
        } else if (createProjectModalOpen) {
          setCreateProjectModalOpen(false);
        } else if (createTaskModalOpen) {
          closeCreateTask();
        } else if (selectedTaskId) {
          setSelectedTaskId(null);
        } else if (mobileSidebarOpen) {
          setMobileSidebarOpen(false);
        }
        return;
      }

      if (inInput || e.metaKey || e.ctrlKey || e.altKey) return;

      if (e.key.toLowerCase() === 'c') {
        e.preventDefault();
        openCreateTask(filters.projectId ? { projectId: filters.projectId } : {});
      } else if (e.key === '?') {
        e.preventDefault();
        setShortcutsModalOpen((open) => !open);
      } else if (e.key === '1') {
        setActiveView('overview');
      } else if (e.key === '2') {
        setActiveView('board');
      } else if (e.key === '3') {
        setActiveView('list');
      } else if (e.key === '4') {
        setActiveView('calendar');
      } else if (e.key === '5') {
        setActiveView('inbox');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    commandPaletteOpen,
    shortcutsModalOpen,
    createProjectModalOpen,
    createTaskModalOpen,
    selectedTaskId,
    mobileSidebarOpen,
    closeCreateTask,
    openCreateTask,
    filters.projectId,
  ]);

  const value: TaskFlowContextValue = {
    state,
    activeView,
    setActiveView,
    filters,
    setFilters,
    resetFilters,
    activeFilterCount,
    selectedTaskId,
    setSelectedTaskId,
    createTaskModalOpen,
    createTaskDefaults,
    openCreateTask,
    closeCreateTask,
    commandPaletteOpen,
    setCommandPaletteOpen,
    createProjectModalOpen,
    setCreateProjectModalOpen,
    shortcutsModalOpen,
    setShortcutsModalOpen,
    mobileSidebarOpen,
    setMobileSidebarOpen,
    resolvedTheme,
    toasts,
    dismissToast,
    notify,
    createTask,
    updateTask,
    deleteTask,
    duplicateTask,
    moveTask,
    reorderColumn,
    bulkUpdateTasks,
    bulkDeleteTasks,
    addSubtask,
    toggleSubtask,
    deleteSubtask,
    addComment,
    toggleColumnCollapse,
    createProject,
    deleteProject,
    addMember,
    markInboxRead,
    markAllInboxRead,
    archiveInboxItem,
    unreadInboxCount,
    updateSettings,
    toggleTheme,
    exportData,
    importData,
    resetDemoData,
  };

  return <TaskFlowContext.Provider value={value}>{children}</TaskFlowContext.Provider>;
}

export function useTaskFlow() {
  const ctx = useContext(TaskFlowContext);
  if (!ctx) throw new Error('useTaskFlow must be used within TaskFlowProvider');
  return ctx;
}
