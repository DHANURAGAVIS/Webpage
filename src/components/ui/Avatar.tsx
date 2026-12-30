import { Member } from '../../types';

export function Avatar({
  member,
  size = 20,
  title,
}: {
  member: Member | undefined | null;
  size?: number;
  title?: string;
}) {
  if (!member) {
    return (
      <span
        title={title ?? 'Unassigned'}
        style={{ width: size, height: size }}
        className="inline-flex shrink-0 items-center justify-center rounded-full border border-dashed border-[var(--border-strong)] bg-[var(--bg-subtle)] text-[9px] font-medium text-[var(--text-muted)]"
      >
        —
      </span>
    );
  }

  const fontSize = size <= 18 ? 8 : size <= 22 ? 9.5 : size <= 28 ? 11 : 12;

  return (
    <span
      title={title ?? `${member.name} · ${member.role}`}
      style={{
        width: size,
        height: size,
        backgroundColor: member.color,
        fontSize,
      }}
      className="inline-flex shrink-0 items-center justify-center rounded-full font-semibold tracking-tight text-white ring-1 ring-black/10 dark:ring-white/15 select-none"
    >
      {member.initials}
    </span>
  );
}

