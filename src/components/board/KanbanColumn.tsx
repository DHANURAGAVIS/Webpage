import { useEffect, useRef, useState } from 'react';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { ChevronRight, PanelLeftClose, Plus } from 'lucide-react';
import { Task, TaskStatus } from '../../types';
import { StatusMeta } from '../../utils/constants';
import { useTaskFlow } from '../../context/TaskFlowContext';
import { StatusGlyph } from '../ui/Glyphs';
import { SortableKanbanCard } from './KanbanCard';

interface KanbanColumnProps {
  status: StatusMeta;
  tasks: Task[];
  isOver: boolean;
  onOpenTask: (taskId: string) => void;
}

export function KanbanColumn({ status, tasks, isOver, onOpenTask }: KanbanColumnProps) {
  const { state, filters, createTask, openCreateTask, toggleColumnCollapse } = useTaskFlow();
  const isCollapsed = state.collapsedColumns.includes(status.id);
  const [adding, setAdding] = useState(false);
  const [draftTitle, setDraftTitle] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const { setNodeRef } = useDroppable({
    id: `col-${status.id}`,
    data: { type: 'column', status: status.id },
  });

  useEffect(() => {
    if (adding) inputRef.current?.focus();
  }, [adding]);

  const submitQuickAdd = () => {
    const clean = draftTitle.trim();
    if (!clean) {
      setAdding(false);
      return;
    }
    createTask({
      title: clean,
      status: status.id,
      projectId: filters.projectId ?? state.projects[0]?.id,
      priority: filters.priority !== 'all' ? filters.priority : 'medium',
    });
    setDraftTitle('');
    setAdding(false);
  };

  const overWip = status.wipLimit !== undefined && tasks.length > status.wipLimit;

  if (isCollapsed) {
    return (
      <div
        ref={setNodeRef}
        onClick={() => toggleColumnCollapse(status.id)}
        title={`Expand ${status.label} (${tasks.length})`}
        className={`flex h-full w-11 shrink-0 cursor-pointer flex-col items-center gap-3 rounded-xl border py-3 transition-colors ${
          isOver
            ? 'border-[var(--accent)]/50 bg-[var(--accent-subtle)]'
            : 'border-[var(--border-subtle)] bg-[var(--bg-column)] hover:border-[var(--border-strong)]'
        }`}
      >
        <StatusGlyph status={status.id} size={14} />
        <span className="tabular-nums rounded-full bg-[var(--bg-surface)] px-1.5 py-0.5 text-[10.5px] font-semibold text-[var(--text-secondary)] ring-1 ring-[var(--border)]">
          {tasks.length}
        </span>
        <span
          className="text-[11.5px] font-medium text-[var(--text-secondary)] tracking-wide"
          style={{ writingMode: 'vertical-rl' }}
        >
          {status.label}
        </span>
        <ChevronRight className="mt-auto h-3.5 w-3.5 text-[var(--text-muted)]" />
      </div>
    );
  }

  return (
    <section
      ref={setNodeRef}
      aria-label={`${status.label} column`}
      className={`flex h-full w-[288px] sm:w-[296px] shrink-0 snap-start flex-col rounded-xl border transition-colors duration-150 ${
        isOver
          ? 'border-[var(--accent)]/45 bg-[var(--accent-subtle)]/55 ring-1 ring-[var(--accent)]/25'
          : 'border-[var(--border-subtle)] bg-[var(--bg-column)]'
      }`}
    >
      {/* Column header */}
      <div className="flex h-10 shrink-0 items-center justify-between gap-2 px-3">
        <div className="flex min-w-0 items-center gap-2">
          <StatusGlyph status={status.id} size={14} />
          <h2 className="truncate text-[12.5px] font-semibold tracking-[-0.01em] text-[var(--text-primary)]">
            {status.label}
          </h2>
          <span
            title={status.wipLimit ? `WIP limit: ${status.wipLimit}` : undefined}
            className={`tabular-nums rounded-full px-1.5 py-[1px] text-[10.5px] font-medium ${
              overWip
                ? 'bg-[var(--danger-subtle)] text-[var(--danger)]'
                : 'bg-[var(--bg-surface)]/80 text-[var(--text-tertiary)] ring-1 ring-[var(--border-subtle)]'
            }`}
          >
            {tasks.length}
            {status.wipLimit ? `/${status.wipLimit}` : ''}
          </span>
        </div>

        <div className="flex items-center gap-0.5">
          <button
            type="button"
            onClick={() => openCreateTask({ status: status.id, projectId: filters.projectId ?? undefined })}
            aria-label={`Add task to ${status.label}`}
            title={`Add task to ${status.label}`}
            className="inline-flex h-6 w-6 items-center justify-center rounded-md text-[var(--text-tertiary)] hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)] transition-colors"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => toggleColumnCollapse(status.id)}
            aria-label={`Collapse ${status.label} column`}
            title="Collapse column"
            className="inline-flex h-6 w-6 items-center justify-center rounded-md text-[var(--text-tertiary)] hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)] transition-colors"
          >
            <PanelLeftClose className="h-3 w-3" />
          </button>
        </div>
      </div>

      {/* Cards container */}
      <div className="flex-1 overflow-y-auto px-2 pb-2 pt-0.5">
        <SortableContext items={tasks.map((t) => t.id)} strategy={verticalListSortingStrategy}>
          <div className="flex flex-col gap-2 min-h-[56px]">
            {tasks.map((task) => (
              <SortableKanbanCard key={task.id} task={task} onOpen={() => onOpenTask(task.id)} />
            ))}

            {tasks.length === 0 && !adding && (
              <div
                className={`flex h-24 items-center justify-center rounded-lg border border-dashed text-[12px] transition-colors ${
                  isOver
                    ? 'border-[var(--accent)]/50 text-[var(--accent-text)] bg-[var(--accent-subtle)]/40'
                    : 'border-[var(--border)] text-[var(--text-muted)]'
                }`}
              >
                {isOver ? 'Drop task here' : 'No tasks in stage'}
              </div>
            )}
          </div>
        </SortableContext>

        {/* Inline Quick-Add Composer */}
        {adding ? (
          <div className="mt-2 rounded-lg border border-[var(--accent)]/45 bg-[var(--bg-surface)] p-2 shadow-[var(--shadow-card)] animate-scale-in">
            <input
              ref={inputRef}
              type="text"
              value={draftTitle}
              onChange={(e) => setDraftTitle(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  submitQuickAdd();
                } else if (e.key === 'Escape') {
                  setDraftTitle('');
                  setAdding(false);
                }
              }}
              placeholder="Task title..."
              className="w-full bg-transparent text-[12.5px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
            />
            <div className="mt-2 flex items-center justify-end gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setDraftTitle('');
                  setAdding(false);
                }}
                className="rounded-md px-2 py-1 text-[11.5px] font-medium text-[var(--text-tertiary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={submitQuickAdd}
                className="rounded-md bg-[var(--accent)] px-2.5 py-1 text-[11.5px] font-medium text-white hover:bg-[var(--accent-hover)] transition-colors"
              >
                Add
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setAdding(true)}
            className="mt-2 flex h-8 w-full items-center gap-1.5 rounded-lg px-2 text-[12px] font-medium text-[var(--text-tertiary)] transition-colors hover:bg-[var(--bg-surface)]/80 hover:text-[var(--text-primary)]"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add task</span>
          </button>
        )}
      </div>
    </section>
  );
}

export type ColumnDropId = `col-${TaskStatus}`;
