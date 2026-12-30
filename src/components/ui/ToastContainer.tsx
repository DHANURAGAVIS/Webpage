import { CheckCircle2, Info, RotateCcw, Trash2, X } from 'lucide-react';
import { useTaskFlow } from '../../context/TaskFlowContext';

export function ToastContainer() {
  const { toasts, dismissToast } = useTaskFlow();

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed bottom-4 right-4 z-[80] flex flex-col gap-2 max-w-[340px] w-[calc(100vw-2rem)]"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="tf-popover animate-toast-in pointer-events-auto flex items-start gap-2.5 rounded-lg px-3 py-2.5"
        >
          <span className="mt-0.5 shrink-0">
            {toast.tone === 'success' ? (
              <CheckCircle2 className="h-4 w-4 text-[var(--success)]" />
            ) : toast.tone === 'danger' ? (
              <Trash2 className="h-4 w-4 text-[var(--danger)]" />
            ) : (
              <Info className="h-4 w-4 text-[var(--accent)]" />
            )}
          </span>
          <div className="min-w-0 flex-1">
            <div className="text-[12.5px] font-medium text-[var(--text-primary)]">{toast.title}</div>
            {toast.description && (
              <div className="mt-0.5 truncate text-[11.5px] text-[var(--text-tertiary)]">
                {toast.description}
              </div>
            )}
          </div>
          <div className="flex items-center gap-1 shrink-0">
            {toast.undoAction && (
              <button
                type="button"
                onClick={() => {
                  toast.undoAction?.();
                  dismissToast(toast.id);
                }}
                className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11.5px] font-medium text-[var(--accent-text)] hover:bg-[var(--accent-subtle)] transition-colors"
              >
                <RotateCcw className="h-3 w-3" />
                Undo
              </button>
            )}
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
              className="rounded-md p-1 text-[var(--text-tertiary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] transition-colors"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}

