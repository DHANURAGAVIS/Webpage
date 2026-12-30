import React, { useEffect, useRef, useState } from 'react';
import { Calendar, Tag, X } from 'lucide-react';
import { useTaskFlow } from '../../context/TaskFlowContext';
import { ALL_TAGS, PRIORITIES, PRIORITY_MAP, STATUSES, STATUS_MAP } from '../../utils/constants';
import { TaskPriority, TaskStatus } from '../../types';
import { Dropdown } from '../ui/Dropdown';
import { Avatar } from '../ui/Avatar';
import { PriorityGlyph, StatusGlyph } from '../ui/Glyphs';

export function CreateTaskModal() {
  const { state, createTaskModalOpen, createTaskDefaults, closeCreateTask, createTask } = useTaskFlow();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<TaskStatus>('todo');
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [projectId, setProjectId] = useState(state.projects[0]?.id ?? 'proj-platform');
  const [assigneeId, setAssigneeId] = useState<string | null>(state.settings.currentUserId);
  const [dueDate, setDueDate] = useState<string>('');
  const [estimate, setEstimate] = useState<number | undefined>(2);
  const [tags, setTags] = useState<string[]>([]);
  const titleRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (createTaskModalOpen) {
      setTitle('');
      setDescription('');
      setStatus(createTaskDefaults.status ?? 'todo');
      setPriority(createTaskDefaults.priority ?? 'medium');
      setProjectId(createTaskDefaults.projectId ?? state.projects[0]?.id ?? 'proj-platform');
      setAssigneeId(
        createTaskDefaults.assigneeId !== undefined ? createTaskDefaults.assigneeId : state.settings.currentUserId
      );
      setDueDate(createTaskDefaults.dueDate ?? '');
      setEstimate(createTaskDefaults.estimate ?? 2);
      setTags(createTaskDefaults.tags ?? []);
      setTimeout(() => titleRef.current?.focus(), 30);
    }
  }, [createTaskModalOpen, createTaskDefaults, state.projects, state.settings.currentUserId]);

  if (!createTaskModalOpen) return null;

  const toggleTag = (tag: string) => {
    setTags((prev) => (prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    createTask({
      title,
      description,
      status,
      priority,
      projectId,
      assigneeId,
      dueDate: dueDate || null,
      estimate,
      tags,
    });
    closeCreateTask();
  };

  const project = state.projects.find((p) => p.id === projectId);
  const assignee = state.members.find((m) => m.id === assigneeId);

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-[12vh]">
      <div
        className="animate-fade-in fixed inset-0 bg-[var(--bg-overlay)] backdrop-blur-[2px]"
        onClick={closeCreateTask}
      />

      <form
        onSubmit={handleSubmit}
        role="dialog"
        aria-modal="true"
        aria-label="Create new task"
        className="tf-modal animate-scale-in relative z-10 w-full max-w-[560px] overflow-hidden rounded-xl"
      >
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-4 py-2.5">
          <div className="flex items-center gap-2 text-[12px] font-medium text-[var(--text-secondary)]">
            {project && (
              <span className="inline-flex items-center gap-1.5 rounded bg-[var(--bg-subtle)] px-1.5 py-0.5 text-[11px]">
                <span style={{ backgroundColor: project.color }} className="h-1.5 w-1.5 rounded-full" />
                {project.name}
              </span>
            )}
            <span className="text-[var(--text-muted)]">›</span>
            <span>New task</span>
          </div>
          <button
            type="button"
            onClick={closeCreateTask}
            aria-label="Close modal"
            className="inline-flex h-6 w-6 items-center justify-center rounded-md text-[var(--text-tertiary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="px-4 py-3.5 space-y-2.5">
          <input
            ref={titleRef}
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Task title..."
            className="w-full bg-transparent text-[16px] font-semibold tracking-[-0.015em] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
          />

          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Add description, scope, or acceptance criteria..."
            className="w-full resize-none bg-transparent text-[13px] leading-relaxed text-[var(--text-secondary)] placeholder:text-[var(--text-muted)] focus:outline-none"
          />

          {/* Metadata pills */}
          <div className="flex flex-wrap items-center gap-1.5 pt-1">
            <Dropdown
              value={status}
              widthClass="w-40"
              onSelect={(v) => setStatus(v as TaskStatus)}
              options={STATUSES.map((s) => ({
                value: s.id,
                label: s.label,
                icon: <StatusGlyph status={s.id} size={12} />,
              }))}
              trigger={
                <span className="inline-flex h-7 items-center gap-1.5 rounded-md border border-[var(--border)] bg-[var(--bg-surface)] px-2 text-[12px] text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors">
                  <StatusGlyph status={status} size={12} />
                  {STATUS_MAP[status].shortLabel}
                </span>
              }
            />

            <Dropdown
              value={priority}
              widthClass="w-36"
              onSelect={(v) => setPriority(v as TaskPriority)}
              options={PRIORITIES.map((p) => ({
                value: p.id,
                label: p.label,
                icon: <PriorityGlyph priority={p.id} size={12} />,
              }))}
              trigger={
                <span className="inline-flex h-7 items-center gap-1.5 rounded-md border border-[var(--border)] bg-[var(--bg-surface)] px-2 text-[12px] text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors">
                  <PriorityGlyph priority={priority} size={12} />
                  {PRIORITY_MAP[priority].label}
                </span>
              }
            />

            <Dropdown
              value={projectId}
              widthClass="w-44"
              onSelect={setProjectId}
              options={state.projects.map((p) => ({
                value: p.id,
                label: p.name,
                icon: <span style={{ backgroundColor: p.color }} className="h-2 w-2 rounded-full" />,
              }))}
              trigger={
                <span className="inline-flex h-7 items-center gap-1.5 rounded-md border border-[var(--border)] bg-[var(--bg-surface)] px-2 text-[12px] text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors">
                  {project && <span style={{ backgroundColor: project.color }} className="h-2 w-2 rounded-full" />}
                  {project?.key}
                </span>
              }
            />

            <Dropdown
              value={assigneeId ?? 'unassigned'}
              widthClass="w-48"
              onSelect={(v) => setAssigneeId(v === 'unassigned' ? null : v)}
              options={[
                { value: 'unassigned', label: 'Unassigned', icon: <Avatar member={null} size={16} /> },
                ...state.members.map((m) => ({
                  value: m.id,
                  label: m.name,
                  icon: <Avatar member={m} size={16} />,
                })),
              ]}
              trigger={
                <span className="inline-flex h-7 items-center gap-1.5 rounded-md border border-[var(--border)] bg-[var(--bg-surface)] px-2 text-[12px] text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors">
                  <Avatar member={assignee} size={16} />
                  {assignee ? assignee.name.split(' ')[0] : 'Unassigned'}
                </span>
              }
            />

            <label className="relative inline-flex h-7 items-center">
              <Calendar className="pointer-events-none absolute left-2 h-3 w-3 text-[var(--text-tertiary)]" />
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                aria-label="Due date"
                className="tabular-nums h-7 rounded-md border border-[var(--border)] bg-[var(--bg-surface)] pl-6 pr-1.5 text-[11.5px] text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
              />
            </label>

            <Dropdown
              widthClass="w-44"
              header="Labels"
              onSelect={toggleTag}
              options={ALL_TAGS.map((tag) => ({
                value: tag,
                label: `${tags.includes(tag) ? '✓ ' : ''}${tag}`,
              }))}
              trigger={
                <span className="inline-flex h-7 items-center gap-1.5 rounded-md border border-[var(--border)] bg-[var(--bg-surface)] px-2 text-[12px] text-[var(--text-secondary)] hover:border-[var(--border-strong)] transition-colors">
                  <Tag className="h-3 w-3 text-[var(--text-tertiary)]" />
                  {tags.length > 0 ? `${tags.length} label${tags.length > 1 ? 's' : ''}` : 'Labels'}
                </span>
              }
            />
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-[var(--border-subtle)] bg-[var(--bg-app)]/55 px-4 py-2.5">
          <div className="flex items-center gap-1.5 text-[11.5px] text-[var(--text-tertiary)]">
            <span>Points:</span>
            {[1, 2, 3, 5, 8].map((pt) => (
              <button
                key={pt}
                type="button"
                onClick={() => setEstimate(estimate === pt ? undefined : pt)}
                className={`tabular-nums h-6 w-6 rounded text-[11px] font-medium transition-colors ${
                  estimate === pt
                    ? 'bg-[var(--accent-subtle)] text-[var(--accent-text)] ring-1 ring-[var(--accent)]/40'
                    : 'hover:bg-[var(--bg-subtle)] text-[var(--text-tertiary)]'
                }`}
              >
                {pt}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={closeCreateTask}
              className="h-7 rounded-md px-3 text-[12px] font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!title.trim()}
              className="h-7 rounded-md bg-[var(--accent)] px-3 text-[12px] font-medium text-white disabled:opacity-45 hover:bg-[var(--accent-hover)] transition-colors"
            >
              Create task
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

