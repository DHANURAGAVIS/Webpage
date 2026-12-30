import { AlertCircle, ArrowUpDown, Filter, Search, Tag, User, X } from 'lucide-react';
import { useTaskFlow } from '../../context/TaskFlowContext';
import { ALL_TAGS, PRIORITIES, PRIORITY_MAP } from '../../utils/constants';
import { FilterState, TaskPriority } from '../../types';
import { Dropdown } from '../ui/Dropdown';
import { Avatar } from '../ui/Avatar';
import { PriorityGlyph } from '../ui/Glyphs';

const SORT_LABELS: Record<FilterState['sortBy'], string> = {
  manual: 'Manual',
  priority: 'Priority',
  dueDate: 'Due date',
  updated: 'Updated',
  title: 'Title',
};

export function FilterBar({ totalCount, visibleCount }: { totalCount: number; visibleCount: number }) {
  const { state, filters, setFilters, resetFilters, activeFilterCount } = useTaskFlow();

  const selectedMember =
    filters.assigneeId !== 'all' && filters.assigneeId !== 'unassigned'
      ? state.members.find((m) => m.id === filters.assigneeId)
      : undefined;

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] bg-[var(--bg-app)] px-3 sm:px-4 py-2 shrink-0">
      <div className="flex flex-wrap items-center gap-1.5 min-w-0">
        {/* Search input */}
        <div className="relative">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-tertiary)]" />
          <input
            type="text"
            value={filters.search}
            onChange={(e) => setFilters((prev) => ({ ...prev, search: e.target.value }))}
            placeholder="Filter tasks..."
            aria-label="Filter tasks"
            className="h-7 w-[150px] sm:w-[190px] rounded-md border border-[var(--border)] bg-[var(--bg-surface)] pl-7 pr-6 text-[12px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] transition-colors hover:border-[var(--border-strong)] focus:border-[var(--accent)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-ring)]"
          />
          {filters.search && (
            <button
              type="button"
              onClick={() => setFilters((prev) => ({ ...prev, search: '' }))}
              aria-label="Clear search"
              className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-[var(--text-tertiary)] hover:text-[var(--text-primary)]"
            >
              <X className="h-3 w-3" />
            </button>
          )}
        </div>

        {/* Priority filter */}
        <Dropdown
          header="Priority"
          value={filters.priority}
          onSelect={(val) => setFilters((prev) => ({ ...prev, priority: val as TaskPriority | 'all' }))}
          options={[
            { value: 'all', label: 'All priorities' },
            ...PRIORITIES.map((p) => ({
              value: p.id,
              label: p.label,
              icon: <PriorityGlyph priority={p.id} />,
            })),
          ]}
          trigger={
            <button
              type="button"
              className={`inline-flex h-7 items-center gap-1.5 rounded-md border px-2 text-[12px] transition-colors ${
                filters.priority !== 'all'
                  ? 'border-[var(--accent)]/40 bg-[var(--accent-subtle)] text-[var(--accent-text)] font-medium'
                  : 'border-[var(--border)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
              }`}
            >
              {filters.priority !== 'all' ? (
                <PriorityGlyph priority={filters.priority} size={12} />
              ) : (
                <Filter className="h-3 w-3 text-[var(--text-tertiary)]" />
              )}
              <span>{filters.priority === 'all' ? 'Priority' : PRIORITY_MAP[filters.priority].label}</span>
            </button>
          }
        />

        {/* Assignee filter */}
        <Dropdown
          header="Assignee"
          widthClass="w-52"
          value={filters.assigneeId}
          onSelect={(val) => setFilters((prev) => ({ ...prev, assigneeId: val }))}
          options={[
            { value: 'all', label: 'Anyone' },
            { value: 'unassigned', label: 'Unassigned', icon: <Avatar member={null} size={16} /> },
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
              className={`inline-flex h-7 items-center gap-1.5 rounded-md border px-2 text-[12px] transition-colors ${
                filters.assigneeId !== 'all'
                  ? 'border-[var(--accent)]/40 bg-[var(--accent-subtle)] text-[var(--accent-text)] font-medium'
                  : 'border-[var(--border)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
              }`}
            >
              {selectedMember ? (
                <Avatar member={selectedMember} size={15} />
              ) : (
                <User className="h-3 w-3 text-[var(--text-tertiary)]" />
              )}
              <span className="max-w-[90px] truncate">
                {filters.assigneeId === 'all'
                  ? 'Assignee'
                  : filters.assigneeId === 'unassigned'
                    ? 'Unassigned'
                    : selectedMember?.name.split(' ')[0]}
              </span>
            </button>
          }
        />

        {/* Tag filter */}
        <Dropdown
          header="Label"
          widthClass="w-44"
          value={filters.tag}
          onSelect={(val) => setFilters((prev) => ({ ...prev, tag: val }))}
          options={[
            { value: 'all', label: 'All labels' },
            ...ALL_TAGS.map((tag) => ({ value: tag, label: tag })),
          ]}
          trigger={
            <button
              type="button"
              className={`hidden sm:inline-flex h-7 items-center gap-1.5 rounded-md border px-2 text-[12px] transition-colors ${
                filters.tag !== 'all'
                  ? 'border-[var(--accent)]/40 bg-[var(--accent-subtle)] text-[var(--accent-text)] font-medium'
                  : 'border-[var(--border)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Tag className="h-3 w-3 text-[var(--text-tertiary)]" />
              <span>{filters.tag === 'all' ? 'Label' : filters.tag}</span>
            </button>
          }
        />

        {/* Overdue toggle */}
        <button
          type="button"
          onClick={() => setFilters((prev) => ({ ...prev, onlyOverdue: !prev.onlyOverdue }))}
          className={`hidden sm:inline-flex h-7 items-center gap-1.5 rounded-md border px-2 text-[12px] transition-colors ${
            filters.onlyOverdue
              ? 'border-[var(--danger)]/40 bg-[var(--danger-subtle)] text-[var(--danger)] font-medium'
              : 'border-[var(--border)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
          }`}
        >
          <AlertCircle className="h-3 w-3" />
          <span>Overdue</span>
        </button>

        {activeFilterCount > 0 && (
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex h-7 items-center gap-1 rounded-md px-2 text-[11.5px] font-medium text-[var(--text-tertiary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] transition-colors"
          >
            <X className="h-3 w-3" />
            Clear ({activeFilterCount})
          </button>
        )}
      </div>

      {/* Right: sort + visible count */}
      <div className="flex items-center gap-2">
        <span className="tabular-nums text-[11.5px] text-[var(--text-tertiary)] whitespace-nowrap">
          {visibleCount === totalCount ? `${totalCount} tasks` : `${visibleCount} of ${totalCount}`}
        </span>

        <Dropdown
          align="right"
          header="Sort by"
          widthClass="w-40"
          value={filters.sortBy}
          onSelect={(val) => setFilters((prev) => ({ ...prev, sortBy: val as FilterState['sortBy'] }))}
          options={Object.entries(SORT_LABELS).map(([value, label]) => ({ value, label }))}
          trigger={
            <button
              type="button"
              className="inline-flex h-7 items-center gap-1.5 rounded-md border border-[var(--border)] bg-[var(--bg-surface)] px-2 text-[12px] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] transition-colors"
            >
              <ArrowUpDown className="h-3 w-3 text-[var(--text-tertiary)]" />
              <span className="hidden sm:inline">{SORT_LABELS[filters.sortBy]}</span>
            </button>
          }
        />
      </div>
    </div>
  );
}

