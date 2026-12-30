import React, { useEffect, useState } from 'react';
import {
  Calendar,
  Check,
  Copy,
  Plus,
  Send,
  Tag,
  Trash2,
  X,
} from 'lucide-react';
import { useTaskFlow } from '../../context/TaskFlowContext';
import { ALL_TAGS, PRIORITIES, PRIORITY_MAP, STATUSES, STATUS_MAP } from '../../utils/constants';
import { formatRelativeTime, isOverdue } from '../../utils/dates';
import { TaskPriority, TaskStatus } from '../../types';
import { Avatar } from '../ui/Avatar';
import { Dropdown } from '../ui/Dropdown';
import { PriorityGlyph, StatusGlyph } from '../ui/Glyphs';
import { TagPill } from '../ui/TagPill';

export function TaskDetailDrawer() {
  const {
    state,
    selectedTaskId,
    setSelectedTaskId,
    updateTask,
    moveTask,
    deleteTask,
    duplicateTask,
    addSubtask,
    toggleSubtask,
    deleteSubtask,
    addComment,
  } = useTaskFlow();

  const task = state.tasks.find((t) => t.id === selectedTaskId);
  const [titleDraft, setTitleDraft] = useState('');
  const [descDraft, setDescDraft] = useState('');
  const [newSubtask, setNewSubtask] = useState('');
  const [newComment, setNewComment] = useState('');

  useEffect(() => {
    if (task) {
      setTitleDraft(task.title);
      setDescDraft(task.description);
    }
  }, [task?.id]);

  if (!task) return null;

  const project = state.projects.find((p) => p.id === task.projectId);
  const assignee = state.members.find((m) => m.id === task.assigneeId);
  const overdue = isOverdue(task.dueDate, task.status === 'done');
  const completedSub = task.subtasks.filter((s) => s.completed).length;
  const totalSub = task.subtasks.length;

  const toggleTag = (tag: string) => {
    const next = task.tags.includes(tag) ? task.tags.filter((t) => t !== tag) : [...task.tags, tag];
    updateTask(task.id, { tags: next }, true);
  };

  const handleAddSubtask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubtask.trim()) return;
    addSubtask(task.id, newSubtask);
    setNewSubtask('');
  };

  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    addComment(task.id, newComment);
    setNewComment('');
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        className="animate-fade-in fixed inset-0 bg-[var(--bg-overlay)] backdrop-blur-[1.5px]"
        onClick={() => setSelectedTaskId(null)}
      />

      {/* Slide-over panel */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={`Task ${task.id} details`}
        className="animate-drawer-in relative z-10 flex h-full w-full max-w-[540px] flex-col border-l border-[var(--border)] bg-[var(--bg-elevated)] shadow-2xl"
      >
        {/* Drawer header */}
        <div className="flex h-12 shrink-0 items-center justify-between gap-2 border-b border-[var(--border)] px-4">
          <div className="flex items-center gap-2">
            {project && (
              <span className="inline-flex items-center gap-1.5 rounded-md bg-[var(--bg-subtle)] px-2 py-0.5 text-[11.5px] font-medium text-[var(--text-secondary)]">
                <span style={{ backgroundColor: project.color }} className="h-1.5 w-1.5 rounded-full" />
                {project.key}
              </span>
            )}
            <span className="font-mono-id text-[12px] font-medium text-[var(--text-tertiary)]">
              {task.id}
            </span>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => {
                const copy = duplicateTask(task.id);
                if (copy) setSelectedTaskId(copy.id);
              }}
              title="Duplicate task"
              aria-label="Duplicate task"
              className="inline-flex h-7 w-7 items-center justify-center rounded-md text-[var(--text-tertiary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] transition-colors"
            >
              <Copy className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => deleteTask(task.id)}
              title="Delete task"
              aria-label="Delete task"
              className="inline-flex h-7 w-7 items-center justify-center rounded-md text-[var(--text-tertiary)] hover:bg-[var(--danger-subtle)] hover:text-[var(--danger)] transition-colors"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
            <div className="mx-1 h-4 w-px bg-[var(--border)]" />
            <button
              type="button"
              onClick={() => setSelectedTaskId(null)}
              aria-label="Close panel"
              className="inline-flex h-7 w-7 items-center justify-center rounded-md text-[var(--text-tertiary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Scrollable content */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
          {/* Editable Title */}
          <div>
            <textarea
              rows={2}
              value={titleDraft}
              onChange={(e) => setTitleDraft(e.target.value)}
              onBlur={() => {
                const clean = titleDraft.trim();
                if (clean && clean !== task.title) updateTask(task.id, { title: clean }, true);
                else setTitleDraft(task.title);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  (e.target as HTMLTextAreaElement).blur();
                }
              }}
              className="w-full resize-none rounded-md bg-transparent text-[18px] font-semibold leading-snug tracking-[-0.02em] text-[var(--text-primary)] focus:bg-[var(--bg-subtle)]/50 focus:outline-none focus:ring-1 focus:ring-[var(--border-strong)] px-1 -mx-1 py-0.5 transition-colors"
            />
          </div>

          {/* Properties grid */}
          <div className="grid grid-cols-[100px_1fr] gap-y-2.5 gap-x-3 rounded-xl border border-[var(--border)] bg-[var(--bg-app)]/55 p-3.5 text-[12.5px]">
            <span className="self-center text-[var(--text-tertiary)]">Status</span>
            <div>
              <Dropdown
                value={task.status}
                widthClass="w-44"
                onSelect={(val) => moveTask(task.id, val as TaskStatus)}
                options={STATUSES.map((s) => ({
                  value: s.id,
                  label: s.label,
                  icon: <StatusGlyph status={s.id} size={13} />,
                }))}
                trigger={
                  <button
                    type="button"
                    className="inline-flex h-7 items-center gap-2 rounded-md border border-[var(--border)] bg-[var(--bg-surface)] px-2.5 text-[12.5px] font-medium text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors"
                  >
                    <StatusGlyph status={task.status} size={13} />
                    {STATUS_MAP[task.status].label}
                  </button>
                }
              />
            </div>

            <span className="self-center text-[var(--text-tertiary)]">Priority</span>
            <div>
              <Dropdown
                value={task.priority}
                widthClass="w-40"
                onSelect={(val) => updateTask(task.id, { priority: val as TaskPriority })}
                options={PRIORITIES.map((p) => ({
                  value: p.id,
                  label: p.label,
                  icon: <PriorityGlyph priority={p.id} size={12} />,
                }))}
                trigger={
                  <button
                    type="button"
                    className="inline-flex h-7 items-center gap-2 rounded-md border border-[var(--border)] bg-[var(--bg-surface)] px-2.5 text-[12.5px] font-medium text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors"
                  >
                    <PriorityGlyph priority={task.priority} size={12} />
                    {PRIORITY_MAP[task.priority].label}
                  </button>
                }
              />
            </div>

            <span className="self-center text-[var(--text-tertiary)]">Assignee</span>
            <div>
              <Dropdown
                value={task.assigneeId ?? 'unassigned'}
                widthClass="w-52"
                onSelect={(val) =>
                  updateTask(task.id, { assigneeId: val === 'unassigned' ? null : val }, true)
                }
                options={[
                  { value: 'unassigned', label: 'Unassigned', icon: <Avatar member={null} size={18} /> },
                  ...state.members.map((m) => ({
                    value: m.id,
                    label: m.name,
                    description: m.role,
                    icon: <Avatar member={m} size={18} />,
                  })),
                ]}
                trigger={
                  <button
                    type="button"
                    className="inline-flex h-7 items-center gap-2 rounded-md border border-[var(--border)] bg-[var(--bg-surface)] px-2 text-[12.5px] text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors"
                  >
                    <Avatar member={assignee} size={18} />
                    <span>{assignee ? assignee.name : 'Unassigned'}</span>
                  </button>
                }
              />
            </div>

            <span className="self-center text-[var(--text-tertiary)]">Project</span>
            <div>
              <Dropdown
                value={task.projectId}
                widthClass="w-48"
                onSelect={(val) => updateTask(task.id, { projectId: val }, true)}
                options={state.projects.map((p) => ({
                  value: p.id,
                  label: p.name,
                  icon: (
                    <span style={{ backgroundColor: p.color }} className="h-2.5 w-2.5 rounded-full" />
                  ),
                }))}
                trigger={
                  <button
                    type="button"
                    className="inline-flex h-7 items-center gap-2 rounded-md border border-[var(--border)] bg-[var(--bg-surface)] px-2.5 text-[12.5px] text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors"
                  >
                    {project && (
                      <span style={{ backgroundColor: project.color }} className="h-2 w-2 rounded-full" />
                    )}
                    <span>{project?.name}</span>
                  </button>
                }
              />
            </div>

            <span className="self-center text-[var(--text-tertiary)]">Due date</span>
            <div className="flex items-center gap-2">
              <div className="relative inline-flex items-center">
                <Calendar
                  className={`pointer-events-none absolute left-2.5 h-3.5 w-3.5 ${
                    overdue ? 'text-[var(--danger)]' : 'text-[var(--text-tertiary)]'
                  }`}
                />
                <input
                  type="date"
                  value={task.dueDate ?? ''}
                  onChange={(e) => updateTask(task.id, { dueDate: e.target.value || null }, true)}
                  className={`tabular-nums h-7 rounded-md border bg-[var(--bg-surface)] pl-8 pr-2 text-[12px] focus:border-[var(--accent)] focus:outline-none ${
                    overdue
                      ? 'border-[var(--danger)]/45 text-[var(--danger)]'
                      : 'border-[var(--border)] text-[var(--text-primary)]'
                  }`}
                />
              </div>
              {task.dueDate && (
                <button
                  type="button"
                  onClick={() => updateTask(task.id, { dueDate: null }, true)}
                  className="text-[11px] text-[var(--text-tertiary)] hover:text-[var(--text-primary)]"
                >
                  Clear
                </button>
              )}
            </div>

            <span className="self-center text-[var(--text-tertiary)]">Estimate</span>
            <div className="flex items-center gap-1">
              {[1, 2, 3, 5, 8].map((pt) => {
                const active = task.estimate === pt;
                return (
                  <button
                    key={pt}
                    type="button"
                    onClick={() => updateTask(task.id, { estimate: active ? undefined : pt }, true)}
                    className={`tabular-nums h-6 w-7 rounded-md border text-[11.5px] font-medium transition-colors ${
                      active
                        ? 'border-[var(--accent)]/50 bg-[var(--accent-subtle)] text-[var(--accent-text)]'
                        : 'border-[var(--border)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                    }`}
                  >
                    {pt}
                  </button>
                );
              })}
              <span className="ml-1.5 text-[11px] text-[var(--text-muted)]">pts</span>
            </div>

            <span className="pt-1 text-[var(--text-tertiary)]">Labels</span>
            <div className="flex flex-wrap items-center gap-1.5">
              {task.tags.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => toggleTag(tag)}
                  title="Click to remove"
                  className="group transition-opacity hover:opacity-75"
                >
                  <TagPill tag={tag} />
                </button>
              ))}
              <Dropdown
                widthClass="w-44"
                header="Toggle label"
                onSelect={toggleTag}
                options={ALL_TAGS.map((tag) => ({
                  value: tag,
                  label: tag,
                  icon: task.tags.includes(tag) ? (
                    <Check className="h-3 w-3 text-[var(--accent)]" />
                  ) : (
                    <Tag className="h-3 w-3 text-[var(--text-muted)]" />
                  ),
                }))}
                trigger={
                  <button
                    type="button"
                    className="inline-flex h-6 items-center gap-1 rounded-[5px] border border-dashed border-[var(--border-strong)] px-2 text-[11px] text-[var(--text-tertiary)] hover:border-[var(--accent)] hover:text-[var(--text-primary)] transition-colors"
                  >
                    <Plus className="h-3 w-3" />
                    Add
                  </button>
                }
              />
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--text-tertiary)]">
              Description
            </label>
            <textarea
              rows={4}
              value={descDraft}
              onChange={(e) => setDescDraft(e.target.value)}
              onBlur={() => {
                if (descDraft !== task.description) {
                  updateTask(task.id, { description: descDraft }, true);
                }
              }}
              placeholder="Add context, acceptance criteria, or links..."
              className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg-surface)] px-3 py-2 text-[13px] leading-relaxed text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-ring)]"
            />
          </div>

          {/* Subtasks */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--text-tertiary)]">
                Subtasks
              </span>
              {totalSub > 0 && (
                <span className="tabular-nums text-[11.5px] font-medium text-[var(--text-tertiary)]">
                  {completedSub} of {totalSub} completed
                </span>
              )}
            </div>

            {totalSub > 0 && (
              <div className="mb-2.5 h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{
                    width: `${(completedSub / totalSub) * 100}%`,
                    backgroundColor: completedSub === totalSub ? 'var(--success)' : 'var(--accent)',
                  }}
                />
              </div>
            )}

            <div className="space-y-1">
              {task.subtasks.map((st) => (
                <div
                  key={st.id}
                  className="group flex items-center gap-2.5 rounded-md px-2 py-1.5 hover:bg-[var(--bg-subtle)]/70 transition-colors"
                >
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={st.completed}
                    onClick={() => toggleSubtask(task.id, st.id)}
                    className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-[4px] border transition-colors ${
                      st.completed
                        ? 'border-[var(--success)] bg-[var(--success)] text-white'
                        : 'border-[var(--border-strong)] bg-[var(--bg-surface)] hover:border-[var(--accent)]'
                    }`}
                  >
                    {st.completed && <Check className="h-2.5 w-2.5 stroke-[3]" />}
                  </button>
                  <span
                    className={`flex-1 text-[12.5px] ${
                      st.completed ? 'text-[var(--text-tertiary)] line-through' : 'text-[var(--text-primary)]'
                    }`}
                  >
                    {st.title}
                  </span>
                  <button
                    type="button"
                    onClick={() => deleteSubtask(task.id, st.id)}
                    aria-label="Remove subtask"
                    className="opacity-0 group-hover:opacity-100 inline-flex h-5 w-5 items-center justify-center rounded text-[var(--text-muted)] hover:text-[var(--danger)] transition-all"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>

            <form onSubmit={handleAddSubtask} className="mt-2 flex items-center gap-2">
              <input
                type="text"
                value={newSubtask}
                onChange={(e) => setNewSubtask(e.target.value)}
                placeholder="Add a subtask..."
                className="h-8 flex-1 rounded-md border border-[var(--border)] bg-[var(--bg-surface)] px-2.5 text-[12.5px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
              />
              <button
                type="submit"
                disabled={!newSubtask.trim()}
                className="h-8 rounded-md border border-[var(--border)] bg-[var(--bg-surface)] px-3 text-[12px] font-medium text-[var(--text-primary)] disabled:opacity-45 hover:border-[var(--border-strong)] transition-colors"
              >
                Add
              </button>
            </form>
          </div>

          {/* Comments */}
          <div className="border-t border-[var(--border-subtle)] pt-4">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--text-tertiary)]">
                Activity & comments ({task.comments.length})
              </span>
              <span className="text-[11px] text-[var(--text-muted)]">
                Updated {formatRelativeTime(task.updatedAt)}
              </span>
            </div>

            <div className="space-y-3 mb-3">
              {task.comments.length === 0 ? (
                <p className="text-[12px] text-[var(--text-muted)]">No comments yet. Start the discussion below.</p>
              ) : (
                task.comments.map((c) => {
                  const author = state.members.find((m) => m.id === c.authorId);
                  return (
                    <div key={c.id} className="flex items-start gap-2.5">
                      <Avatar member={author} size={24} />
                      <div className="flex-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-app)]/70 px-3 py-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[12px] font-semibold text-[var(--text-primary)]">
                            {author?.name ?? 'Teammate'}
                          </span>
                          <span className="text-[10.5px] text-[var(--text-muted)]">
                            {formatRelativeTime(c.createdAt)}
                          </span>
                        </div>
                        <p className="mt-1 text-[12.5px] leading-relaxed text-[var(--text-secondary)]">
                          {c.text}
                        </p>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            <form onSubmit={handleAddComment} className="flex items-center gap-2">
              <input
                type="text"
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Write a comment..."
                className="h-9 flex-1 rounded-lg border border-[var(--border)] bg-[var(--bg-surface)] px-3 text-[12.5px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-ring)]"
              />
              <button
                type="submit"
                disabled={!newComment.trim()}
                aria-label="Post comment"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--accent)] text-white disabled:opacity-40 hover:bg-[var(--accent-hover)] transition-colors"
              >
                <Send className="h-3.5 w-3.5" />
              </button>
            </form>
          </div>
        </div>
      </aside>
    </div>
  );
}

