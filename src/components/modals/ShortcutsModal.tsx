import { X } from 'lucide-react';
import { useTaskFlow } from '../../context/TaskFlowContext';

const SHORTCUTS = [
  { keys: ['⌘', 'K'], desc: 'Open command palette' },
  { keys: ['C'], desc: 'Create new task' },
  { keys: ['1'], desc: 'Go to Dashboard' },
  { keys: ['2'], desc: 'Go to Board (Kanban)' },
  { keys: ['3'], desc: 'Go to List view' },
  { keys: ['4'], desc: 'Go to Calendar' },
  { keys: ['5'], desc: 'Go to Inbox' },
  { keys: ['?'], desc: 'Toggle shortcuts modal' },
  { keys: ['Esc'], desc: 'Close active modal or drawer' },
];

export function ShortcutsModal() {
  const { shortcutsModalOpen, setShortcutsModalOpen } = useTaskFlow();

  if (!shortcutsModalOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
      <div
        className="animate-fade-in fixed inset-0 bg-[var(--bg-overlay)] backdrop-blur-[2px]"
        onClick={() => setShortcutsModalOpen(false)}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Keyboard shortcuts"
        className="tf-modal animate-scale-in relative z-10 w-full max-w-[400px] overflow-hidden rounded-xl"
      >
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-4 py-3">
          <h3 className="text-[13.5px] font-semibold text-[var(--text-primary)]">Keyboard shortcuts</h3>
          <button
            type="button"
            onClick={() => setShortcutsModalOpen(false)}
            aria-label="Close shortcuts"
            className="inline-flex h-6 w-6 items-center justify-center rounded-md text-[var(--text-tertiary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="divide-y divide-[var(--border-subtle)] px-4 py-2">
          {SHORTCUTS.map((s) => (
            <div key={s.desc} className="flex items-center justify-between py-2.5 text-[12.5px]">
              <span className="text-[var(--text-secondary)]">{s.desc}</span>
              <span className="flex items-center gap-1">
                {s.keys.map((k) => (
                  <kbd
                    key={k}
                    className="font-mono-id inline-flex h-5 min-w-[20px] items-center justify-center rounded-[4px] border border-[var(--border)] bg-[var(--bg-subtle)] px-1.5 text-[10.5px] font-medium text-[var(--text-primary)]"
                  >
                    {k}
                  </kbd>
                ))}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

