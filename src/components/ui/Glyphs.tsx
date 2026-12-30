import { TaskPriority, TaskStatus } from '../../types';

export function BrandMark({ size = 20 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect width="24" height="24" rx="6" fill="var(--accent)" />
      <path
        d="M6.5 8.25h7.25M6.5 12h11M6.5 15.75h5.25"
        stroke="#fff"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <circle cx="16.75" cy="8.25" r="1.5" fill="#fff" fillOpacity="0.85" />
    </svg>
  );
}

export function StatusGlyph({
  status,
  size = 14,
  className = '',
}: {
  status: TaskStatus;
  size?: number;
  className?: string;
}) {
  switch (status) {
    case 'backlog':
      return (
        <svg width={size} height={size} viewBox="0 0 16 16" fill="none" className={className} aria-hidden="true">
          <circle
            cx="8"
            cy="8"
            r="5.5"
            stroke="#737a8c"
            strokeWidth="1.4"
            strokeDasharray="2.2 2.2"
          />
        </svg>
      );
    case 'todo':
      return (
        <svg width={size} height={size} viewBox="0 0 16 16" fill="none" className={className} aria-hidden="true">
          <circle cx="8" cy="8" r="5.5" stroke="#858e9f" strokeWidth="1.4" />
        </svg>
      );
    case 'in_progress':
      return (
        <svg width={size} height={size} viewBox="0 0 16 16" fill="none" className={className} aria-hidden="true">
          <circle cx="8" cy="8" r="5.5" stroke="#6366f1" strokeWidth="1.4" />
          <path d="M8 4.2A3.8 3.8 0 0 1 11.8 8H8V4.2Z" fill="#6366f1" />
          <path d="M8 8v3.8A3.8 3.8 0 0 1 4.2 8H8Z" fill="#6366f1" fillOpacity="0.28" />
        </svg>
      );
    case 'in_review':
      return (
        <svg width={size} height={size} viewBox="0 0 16 16" fill="none" className={className} aria-hidden="true">
          <circle cx="8" cy="8" r="5.5" stroke="#d97706" strokeWidth="1.4" />
          <circle cx="8" cy="8" r="2.6" fill="#d97706" />
        </svg>
      );
    case 'done':
      return (
        <svg width={size} height={size} viewBox="0 0 16 16" fill="none" className={className} aria-hidden="true">
          <circle cx="8" cy="8" r="6" fill="#10b981" />
          <path
            d="M5.4 8.2 7.15 9.95 10.65 6.3"
            stroke="#ffffff"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
  }
}

export function PriorityGlyph({
  priority,
  size = 13,
  className = '',
}: {
  priority: TaskPriority;
  size?: number;
  className?: string;
}) {
  if (priority === 'urgent') {
    return (
      <svg width={size} height={size} viewBox="0 0 14 14" fill="none" className={className} aria-hidden="true">
        <rect x="1.5" y="1.5" width="11" height="11" rx="2.5" fill="#ef4444" />
        <path d="M7 4v3.4" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" />
        <circle cx="7" cy="9.9" r="0.85" fill="#fff" />
      </svg>
    );
  }

  const activeColor =
    priority === 'high' ? '#f97316' : priority === 'medium' ? '#eab308' : '#737a8c';
  const inactiveColor = 'var(--border-strong)';
  const activeBars = priority === 'high' ? 3 : priority === 'medium' ? 2 : 1;

  return (
    <svg width={size} height={size} viewBox="0 0 14 14" fill="none" className={className} aria-hidden="true">
      <rect x="1.75" y="8.5" width="2.2" height="3.75" rx="0.8" fill={activeBars >= 1 ? activeColor : inactiveColor} />
      <rect x="5.9" y="5.75" width="2.2" height="6.5" rx="0.8" fill={activeBars >= 2 ? activeColor : inactiveColor} />
      <rect x="10.05" y="2.75" width="2.2" height="9.5" rx="0.8" fill={activeBars >= 3 ? activeColor : inactiveColor} />
    </svg>
  );
}

