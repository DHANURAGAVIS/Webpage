import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
  Calendar,
  CheckSquare,
  Copy,
  ExternalLink,
  MessageSquare,
  MoreHorizontal,
  Trash2,
} from 'lucide-react';
import { Task, TaskStatus } from '../../types';
import { useTaskFlow } from '../../context/TaskFlowContext';
import { STATUSES } from '../../utils/constants';
import { formatDueDate, isDueSoon, isOverdue } from '../../utils/dates';
import { PriorityGlyph, StatusGlyph } from '../ui/Glyphs';
import { TagPill } from '../ui/TagPill';
import { Avatar } from '../ui/Avatar';
import { Dropdown } from '../ui/Dropdown';

interface KanbanCardContentProps {
  task: Task;
  isOverlay?: boolean;
  isDragging?: boolean;
  onClick?: () => void;
}

export function KanbanCardContent({ task, isOverlay, isDragging, onClick }: KanbanCardContentProps) {
  const { state, moveTask, duplicateTask, deleteTask } = useTaskFlow();
  const member = state.members.find((m) => m.id === task.assigneeId);
  const project = state.projects.find((p) => p.id === task.projectId);
  const compact = state.settings.density === 'compact';

  const completedSubtasks = task.subtasks.filter((s) => s.completed).length;
  const totalSubtasks = task.subtasks.length;
  const subtaskPct = totalSubtasks > 0 ? Math.round((completedSubtasks / totalSubtasks) * 100) : 0;

  const isDone = task.status === 'done';
  const overdue = isOverdue(task.dueDate, isDone);
  const dueSoon = isDueSoon(task.dueDate, isDone);

  return (
    <article
      onClick={onClick}
      className={`group relative rounded-lg select-none cursor-pointer ${
        isOverlay ? 'tf-card-drag' : 'tf-card'
      } ${isDragging ? 'opacity-35 ring-1 ring-dashed ring-[var(--accent)]/50' : ''} ${
        compact ? 'p-2.5' : 'p-3'
      }`}
    >
      {/* Top meta row: ID + Priority + Project dot + Quick menu */}
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-1.5">
          <PriorityGlyph priority={task.priority} size={13} />
          {state.settings.showTaskIds && (
            <span className="font-mono-id text-[11px] font-medium tracking-[-0.01em] text-[var(--text-tertiary)]">
              {task.id}
            </span>
          )}
          {project && (
            <span
              title={project.name}
              style={{ backgroundColor: project.color }}
              className="ml-0.5 h-1.5 w-1.5 shrink-0 rounded-full opacity-80"
            />
          )}
        </div>

        {!isOverlay && (
          <div className="opacity-65 sm:opacity-0 sm:group-hover:opacity-100 focus-within:opacity-100 transition-opacity -mr-1 -my-1">
            <Dropdown
              align="right"
              widthClass="w-44"
              ariaLabel={`Actions for ${task.id}`}
              onSelect={(val) => {
                if (val === 'open') onClick?.();
                else if (val === 'duplicate') duplicateTask(task.id);
                else if (val === 'delete') deleteTask(task.id);
                else if (val.startsWith('move:')) {
                  moveTask(task.id, val.replace('move:', '') as TaskStatus);
                }
              }}
              options={[
                { value: 'open', label: 'Open details', icon: <ExternalLink className="h-3.5 w-3.5" /> },
                ...STATUSES.filter((s) => s.id !== task.status).map((s, idx) => ({
                  value: `move:${s.id}`,
                  label: `Move to ${s.label}`,
                  icon: <StatusGlyph status={s.id} size={12} />,
                  dividerAbove: idx === 0,
                })),
                {
                  value: 'duplicate',
                  label: 'Duplicate',
                  icon: <Copy className="h-3.5 w-3.5" />,
                  dividerAbove: true,
                },
                {
                  value: 'delete',
                  label: 'Delete task',
                  icon: <Trash2 className="h-3.5 w-3.5" />,
                  danger: true,
                },
              ]}
              trigger={
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-md text-[var(--text-tertiary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] transition-colors">
                  <MoreHorizontal className="h-3.5 w-3.5" />
                </span>
              }
            />
          </div>
        )}
      </div>

      {/* Title */}
      <h3
        className={`font-medium text-[var(--text-primary)] line-clamp-2 ${
          compact ? 'text-[12.5px] leading-[17px]' : 'text-[13px] leading-[18.5px]'
        } ${isDone ? 'text-[var(--text-secondary)]' : ''}`}
      >
        {task.title}
      </h3>

      {/* Tags */}
      {task.tags.length > 0 && (
        <div className={`flex flex-wrap items-center gap-1 ${compact ? 'mt-2' : 'mt-2.5'}`}>
          {task.tags.slice(0, 3).map((tag) => (
            <TagPill key={tag} tag={tag} compact />
          ))}
        </div>
      )}

      {/* Subtask progress bar */}
      {state.settings.showSubtaskProgress && totalSubtasks > 0 && !compact && (
        <div className="mt-2.5 flex items-center gap-2">
          <div className="h-1 flex-1 overflow-hidden rounded-full bg-[var(--bg-subtle)]">
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{
                width: `${subtaskPct}%`,
                backgroundColor: completedSubtasks === totalSubtasks ? 'var(--success)' : 'var(--accent)',
              }}
            />
          </div>
          <span className="tabular-nums inline-flex items-center gap-1 text-[10.5px] font-medium text-[var(--text-tertiary)]">
            <CheckSquare className="h-3 w-3 opacity-70" />
            {completedSubtasks}/{totalSubtasks}
          </span>
        </div>
      )}

      {/* Footer row */}
      <div
        className={`flex items-center justify-between gap-2 border-t border-[var(--border-subtle)] ${
          compact ? 'mt-2 pt-1.5' : 'mt-2.5 pt-2'
        }`}
      >
        <div className="flex min-w-0 items-center gap-2 text-[11px] text-[var(--text-tertiary)]">
          {task.dueDate && (
            <span
              className={`tabular-nums inline-flex items-center gap-1 whitespace-nowrap rounded px-1 py-[1px] ${
                overdue
                  ? 'bg-[var(--danger-subtle)] text-[var(--danger)] font-medium'
                  : dueSoon
                    ? 'bg-[var(--warning-subtle)] text-[var(--warning)] font-medium'
                    : ''
              }`}
            >
              <Calendar className="h-3 w-3 shrink-0" />
              {formatDueDate(task.dueDate)}
            </span>
          )}

          {task.comments.length > 0 && (
            <span className="tabular-nums inline-flex items-center gap-1">
              <MessageSquare className="h-3 w-3 opacity-75" />
              {task.comments.length}
            </span>
          )}

          {compact && state.settings.showSubtaskProgress && totalSubtasks > 0 && (
            <span className="tabular-nums inline-flex items-center gap-0.5">
              <CheckSquare className="h-3 w-3 opacity-75" />
              {completedSubtasks}/{totalSubtasks}
            </span>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          {state.settings.showEstimates && task.estimate !== undefined && (
            <span
              title={`${task.estimate} pt estimate`}
              className="tabular-nums rounded-[4px] border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-1.5 py-[1px] text-[10px] font-medium text-[var(--text-tertiary)]"
            >
              {task.estimate}p
            </span>
          )}
          <Avatar member={member} size={20} />
        </div>
      </div>
    </article>
  );
}

export function SortableKanbanCard({ task, onOpen }: { task: Task; onOpen: () => void }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: task.id,
    data: { type: 'task', task },
  });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition: transition ?? 'transform 200ms cubic-bezier(0.2, 0, 0, 1)',
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className="touch-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-ring)] rounded-lg"
    >
      <KanbanCardContent task={task} isDragging={isDragging} onClick={onOpen} />
    </div>
  );
}

