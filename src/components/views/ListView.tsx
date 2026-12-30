import { useMemo, useState } from 'react';
import { ArrowDown, Calendar, Check, Trash2, X } from 'lucide-react';
import { useTaskFlow } from '../../context/TaskFlowContext';
import { filterAndSortTasks } from '../../utils/filterTasks';
import { PRIORITIES, STATUSES, STATUS_MAP } from '../../utils/constants';
import { formatDueDate, isDueSoon, isOverdue } from '../../utils/dates';
import { TaskPriority, TaskStatus } from '../../types';
import { FilterBar } from '../layout/FilterBar';
import { PriorityGlyph, StatusGlyph } from '../ui/Glyphs';
import { Avatar } from '../ui/Avatar';
import { TagPill } from '../ui/TagPill';
import { Dropdown } from '../ui/Dropdown';

export function ListView() {
  const {
    state,
    filters,
    setFilters,
    resetFilters,
    setSelectedTaskId,
    updateTask,
    moveTask,
    bulkUpdateTasks,
    bulkDeleteTasks,
  } = useTaskFlow();

  const toggleSort = (field: 'title' | 'priority' | 'dueDate') => {
    setFilters((prev) => ({
      ...prev,
      sortBy: prev.sortBy === field ? 'manual' : field,
    }));
  };

  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const visibleTasks = useMemo(
    () => filterAndSortTasks(state.tasks, filters),
    [state.tasks, filters]
  );

  const allVisibleSelected =
    visibleTasks.length > 0 && visibleTasks.every((t) => selectedIds.includes(t.id));

  const toggleAll = () => {
    if (allVisibleSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(visibleTasks.map((t) => t.id));
    }
  };

  const toggleOne = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  return (
    <div className="relative flex h-full min-h-0 flex-col">
      <FilterBar totalCount={state.tasks.length} visibleCount={visibleTasks.length} />

      <div className="flex-1 overflow-auto">
        {visibleTasks.length === 0 ? (
          <div className="flex h-full min-h-[260px] flex-col items-center justify-center px-4 text-center">
            <p className="text-[14px] font-medium text-[var(--text-primary)]">No matching tasks</p>
            <p className="mt-1 text-[12.5px] text-[var(--text-tertiary)]">
              Try loosening your search or clearing active filters.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-4 inline-flex h-8 items-center rounded-md border border-[var(--border)] bg-[var(--bg-surface)] px-3 text-[12px] font-medium text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <table className="w-full border-collapse text-left">
            <thead className="sticky top-0 z-10 bg-[var(--bg-sidebar)]/95 backdrop-blur-sm border-b border-[var(--border)]">
              <tr className="h-9 text-[11px] font-semibold uppercase tracking-[0.05em] text-[var(--text-tertiary)]">
                <th className="w-10 px-3 sm:px-4">
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={allVisibleSelected}
                    aria-label="Select all visible tasks"
                    onClick={toggleAll}
                    className={`flex h-4 w-4 items-center justify-center rounded-[4px] border transition-colors ${
                      allVisibleSelected
                        ? 'border-[var(--accent)] bg-[var(--accent)] text-white'
                        : 'border-[var(--border-strong)] bg-[var(--bg-surface)] hover:border-[var(--accent)]/60'
                    }`}
                  >
                    {allVisibleSelected && <Check className="h-2.5 w-2.5 stroke-[3]" />}
                  </button>
                </th>
                <th className="w-[74px] px-2">ID</th>
                <th className="min-w-[220px] px-2">
                  <button
                    type="button"
                    onClick={() => toggleSort('title')}
                    className="inline-flex items-center gap-1 uppercase tracking-[0.05em] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
                  >
                    Task
                    {filters.sortBy === 'title' && <ArrowDown className="h-3 w-3 text-[var(--accent)]" />}
                  </button>
                </th>
                <th className="w-[132px] px-2">Status</th>
                <th className="w-[112px] px-2">
                  <button
                    type="button"
                    onClick={() => toggleSort('priority')}
                    className="inline-flex items-center gap-1 uppercase tracking-[0.05em] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
                  >
                    Priority
                    {filters.sortBy === 'priority' && <ArrowDown className="h-3 w-3 text-[var(--accent)]" />}
                  </button>
                </th>
                <th className="hidden lg:table-cell w-[140px] px-2">Project</th>
                <th className="hidden md:table-cell w-[150px] px-2">Labels</th>
                <th className="w-[116px] px-2">
                  <button
                    type="button"
                    onClick={() => toggleSort('dueDate')}
                    className="inline-flex items-center gap-1 uppercase tracking-[0.05em] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
                  >
                    Due
                    {filters.sortBy === 'dueDate' && <ArrowDown className="h-3 w-3 text-[var(--accent)]" />}
                  </button>
                </th>
                <th className="w-[120px] px-3 sm:px-4 text-right">Assignee</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {visibleTasks.map((task) => {
                const isSelected = selectedIds.includes(task.id);
                const member = state.members.find((m) => m.id === task.assigneeId);
                const project = state.projects.find((p) => p.id === task.projectId);
                const overdue = isOverdue(task.dueDate, task.status === 'done');
                const soon = isDueSoon(task.dueDate, task.status === 'done');

                return (
                  <tr
                    key={task.id}
                    onClick={() => setSelectedTaskId(task.id)}
                    className={`group h-11 cursor-pointer transition-colors ${
                      isSelected
                        ? 'bg-[var(--accent-subtle)]/55'
                        : 'bg-[var(--bg-app)] hover:bg-[var(--bg-surface-hover)]'
                    }`}
                  >
                    <td
                      className="px-3 sm:px-4"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleOne(task.id);
                      }}
                    >
                      <button
                        type="button"
                        role="checkbox"
                        aria-checked={isSelected}
                        aria-label={`Select ${task.id}`}
                        className={`flex h-4 w-4 items-center justify-center rounded-[4px] border transition-colors ${
                          isSelected
                            ? 'border-[var(--accent)] bg-[var(--accent)] text-white'
                            : 'border-[var(--border-strong)] bg-[var(--bg-surface)] group-hover:border-[var(--accent)]/60'
                        }`}
                      >
                        {isSelected && <Check className="h-2.5 w-2.5 stroke-[3]" />}
                      </button>
                    </td>

                    <td className="px-2">
                      <span className="font-mono-id text-[11.5px] font-medium text-[var(--text-tertiary)]">
                        {task.id}
                      </span>
                    </td>

                    <td className="px-2 max-w-[380px]">
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className={`truncate text-[13px] font-medium ${
                            task.status === 'done'
                              ? 'text-[var(--text-tertiary)] line-through decoration-[var(--border-strong)]'
                              : 'text-[var(--text-primary)]'
                          }`}
                        >
                          {task.title}
                        </span>
                      </div>
                    </td>

                    <td className="px-2">
                      <Dropdown
                        value={task.status}
                        widthClass="w-40"
                        onSelect={(val) => moveTask(task.id, val as TaskStatus)}
                        options={STATUSES.map((s) => ({
                          value: s.id,
                          label: s.label,
                          icon: <StatusGlyph status={s.id} size={13} />,
                        }))}
                        trigger={
                          <span className="inline-flex h-6 items-center gap-1.5 rounded-md px-1.5 text-[12px] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] transition-colors">
                            <StatusGlyph status={task.status} size={13} />
                            <span>{STATUS_MAP[task.status].shortLabel}</span>
                          </span>
                        }
                      />
                    </td>

                    <td className="px-2">
                      <Dropdown
                        value={task.priority}
                        widthClass="w-36"
                        onSelect={(val) => updateTask(task.id, { priority: val as TaskPriority })}
                        options={PRIORITIES.map((p) => ({
                          value: p.id,
                          label: p.label,
                          icon: <PriorityGlyph priority={p.id} size={12} />,
                        }))}
                        trigger={
                          <span className="inline-flex h-6 items-center gap-1.5 rounded-md px-1.5 text-[12px] capitalize text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] transition-colors">
                            <PriorityGlyph priority={task.priority} size={12} />
                            <span>{task.priority}</span>
                          </span>
                        }
                      />
                    </td>

                    <td className="hidden lg:table-cell px-2">
                      {project && (
                        <span className="inline-flex items-center gap-1.5 text-[12px] text-[var(--text-secondary)]">
                          <span
                            style={{ backgroundColor: project.color }}
                            className="h-2 w-2 rounded-full shrink-0"
                          />
                          <span className="truncate max-w-[100px]">{project.name}</span>
                        </span>
                      )}
                    </td>

                    <td className="hidden md:table-cell px-2">
                      <div className="flex items-center gap-1 overflow-hidden">
                        {task.tags.slice(0, 2).map((tag) => (
                          <TagPill key={tag} tag={tag} compact />
                        ))}
                      </div>
                    </td>

                    <td className="px-2">
                      {task.dueDate ? (
                        <span
                          className={`tabular-nums inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11.5px] ${
                            overdue
                              ? 'bg-[var(--danger-subtle)] text-[var(--danger)] font-medium'
                              : soon
                                ? 'bg-[var(--warning-subtle)] text-[var(--warning)] font-medium'
                                : 'text-[var(--text-secondary)]'
                          }`}
                        >
                          <Calendar className="h-3 w-3 shrink-0" />
                          {formatDueDate(task.dueDate)}
                        </span>
                      ) : (
                        <span className="text-[11.5px] text-[var(--text-muted)]">—</span>
                      )}
                    </td>

                    <td className="px-3 sm:px-4 text-right">
                      <div className="inline-flex justify-end">
                        <Dropdown
                          align="right"
                          widthClass="w-48"
                          value={task.assigneeId ?? 'unassigned'}
                          onSelect={(val) =>
                            updateTask(task.id, { assigneeId: val === 'unassigned' ? null : val })
                          }
                          options={[
                            { value: 'unassigned', label: 'Unassigned', icon: <Avatar member={null} size={18} /> },
                            ...state.members.map((m) => ({
                              value: m.id,
                              label: m.name,
                              icon: <Avatar member={m} size={18} />,
                            })),
                          ]}
                          trigger={
                            <span className="inline-flex items-center gap-1.5 rounded-md px-1.5 py-0.5 hover:bg-[var(--bg-subtle)] transition-colors">
                              <span className="hidden xl:inline text-[12px] text-[var(--text-secondary)]">
                                {member ? member.name.split(' ')[0] : 'Unassigned'}
                              </span>
                              <Avatar member={member} size={20} />
                            </span>
                          }
                        />
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Floating Bulk Action Bar */}
      {selectedIds.length > 0 && (
        <div className="tf-popover animate-toast-in fixed bottom-5 left-1/2 z-40 flex -translate-x-1/2 items-center gap-2 rounded-xl px-3 py-2">
          <span className="tabular-nums text-[12px] font-semibold text-[var(--text-primary)] px-1">
            {selectedIds.length} selected
          </span>
          <div className="h-4 w-px bg-[var(--border)]" />

          <Dropdown
            placement="top"
            header="Move to status"
            widthClass="w-40"
            onSelect={(val) => {
              bulkUpdateTasks(selectedIds, { status: val as TaskStatus });
              setSelectedIds([]);
            }}
            options={STATUSES.map((s) => ({
              value: s.id,
              label: s.label,
              icon: <StatusGlyph status={s.id} size={12} />,
            }))}
            trigger={
              <button
                type="button"
                className="inline-flex h-7 items-center rounded-md border border-[var(--border)] bg-[var(--bg-surface)] px-2.5 text-[12px] font-medium text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] transition-colors"
              >
                Status
              </button>
            }
          />

          <Dropdown
            placement="top"
            header="Set priority"
            widthClass="w-36"
            onSelect={(val) => {
              bulkUpdateTasks(selectedIds, { priority: val as TaskPriority });
              setSelectedIds([]);
            }}
            options={PRIORITIES.map((p) => ({
              value: p.id,
              label: p.label,
              icon: <PriorityGlyph priority={p.id} size={12} />,
            }))}
            trigger={
              <button
                type="button"
                className="inline-flex h-7 items-center rounded-md border border-[var(--border)] bg-[var(--bg-surface)] px-2.5 text-[12px] font-medium text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] transition-colors"
              >
                Priority
              </button>
            }
          />

          <button
            type="button"
            onClick={() => {
              bulkDeleteTasks(selectedIds);
              setSelectedIds([]);
            }}
            className="inline-flex h-7 items-center gap-1 rounded-md bg-[var(--danger-subtle)] px-2.5 text-[12px] font-medium text-[var(--danger)] hover:bg-[var(--danger)]/20 transition-colors"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Delete
          </button>

          <button
            type="button"
            onClick={() => setSelectedIds([])}
            aria-label="Clear selection"
            className="inline-flex h-7 w-7 items-center justify-center rounded-md text-[var(--text-tertiary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] transition-colors"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
