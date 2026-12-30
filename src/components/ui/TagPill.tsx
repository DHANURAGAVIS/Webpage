import { TAG_STYLES } from '../../utils/constants';
import { useTaskFlow } from '../../context/TaskFlowContext';

export function TagPill({ tag, compact = false }: { tag: string; compact?: boolean }) {
  const { resolvedTheme } = useTaskFlow();
  const meta = TAG_STYLES[tag];
  const isDark = resolvedTheme === 'dark';

  const bg = meta ? (isDark ? meta.bgDark : meta.bgLight) : 'var(--bg-subtle)';
  const color = meta ? (isDark ? meta.textDark : meta.textLight) : 'var(--text-secondary)';
  const dot = meta?.dot ?? 'var(--text-tertiary)';

  return (
    <span
      style={{ backgroundColor: bg, color }}
      className={`inline-flex items-center gap-1.5 rounded-[5px] font-medium whitespace-nowrap ${
        compact ? 'px-1.5 py-[1px] text-[10.5px] leading-[15px]' : 'px-2 py-[2px] text-[11px] leading-[16px]'
      }`}
    >
      <span
        style={{ backgroundColor: dot }}
        className="h-1.5 w-1.5 rounded-full shrink-0 opacity-85"
      />
      {tag}
    </span>
  );
}

