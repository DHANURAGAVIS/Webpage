export type TaskStatus = 'backlog' | 'todo' | 'in_progress' | 'in_review' | 'done';

export type TaskPriority = 'urgent' | 'high' | 'medium' | 'low';

export type ViewId = 'overview' | 'board' | 'list' | 'calendar' | 'inbox' | 'settings';

export type ThemeMode = 'light' | 'dark' | 'system';

export type DensityMode = 'comfortable' | 'compact';

export interface Member {
  id: string;
  name: string;
  email: string;
  role: string;
  initials: string;
  color: string; // soft muted hex background
}

export interface Project {
  id: string;
  name: string;
  key: string;
  description: string;
  color: string;
  leadId: string;
}

export interface Subtask {
  id: string;
  title: string;
  completed: boolean;
}

export interface CommentItem {
  id: string;
  authorId: string;
  text: string;
  createdAt: string; // ISO string
}

export interface Task {
  id: string; // e.g., TF-101
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  projectId: string;
  assigneeId: string | null;
  tags: string[];
  dueDate: string | null; // YYYY-MM-DD
  subtasks: Subtask[];
  comments: CommentItem[];
  estimate?: number; // story points
  createdAt: string;
  updatedAt: string;
  order: number;
}

export interface InboxItem {
  id: string;
  taskId: string;
  actorId: string;
  type: 'assigned' | 'status' | 'comment' | 'mention' | 'due';
  message: string;
  createdAt: string;
  read: boolean;
  archived: boolean;
}

export interface ActivityEvent {
  id: string;
  actorId: string;
  action: string;
  taskId?: string;
  taskTitle?: string;
  createdAt: string;
}

export interface Workspace {
  id: string;
  name: string;
  plan: string;
  initials: string;
  color: string;
}

export interface AppSettings {
  theme: ThemeMode;
  density: DensityMode;
  showTaskIds: boolean;
  showSubtaskProgress: boolean;
  showEstimates: boolean;
  sidebarCollapsed: boolean;
  currentUserId: string;
  activeWorkspaceId: string;
}

export interface AppState {
  tasks: Task[];
  projects: Project[];
  members: Member[];
  workspaces: Workspace[];
  inbox: InboxItem[];
  activity: ActivityEvent[];
  settings: AppSettings;
  nextTaskNumber: number;
  collapsedColumns: TaskStatus[];
}

export interface FilterState {
  search: string;
  projectId: string | null; // null = all
  priority: TaskPriority | 'all';
  assigneeId: string | 'all' | 'unassigned';
  tag: string | 'all';
  onlyOverdue: boolean;
  sortBy: 'manual' | 'priority' | 'dueDate' | 'updated' | 'title';
}

export interface ToastItem {
  id: string;
  title: string;
  description?: string;
  tone?: 'default' | 'success' | 'danger';
  undoAction?: () => void;
}

