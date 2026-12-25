import { useEffect } from 'react';
import { RotateCcw, X } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';

export function ModeToast() {
  const { toast, undoLastModeChange, dismissToast } = useAppStore();

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => {
      dismissToast();
    }, 6500);
    return () => window.clearTimeout(timer);
  }, [toast, dismissToast]);

  if (!toast) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="flex items-center justify-between gap-3 px-3.5 py-2 rounded-xl border bg-surface shadow-sm text-xs sm:text-[14px]"
      style={{ borderColor: 'var(--mode-border)' }}
    >
      <div className="flex items-center gap-2 min-w-0">
        <span
          className="w-2 h-2 rounded-full shrink-0"
          style={{ backgroundColor: 'var(--mode-accent)' }}
          aria-hidden="true"
        />
        <span className="font-medium text-[var(--text-primary)] truncate">
          {toast.message}
        </span>
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        {toast.canUndo && (
          <button
            type="button"
            onClick={undoLastModeChange}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[var(--border-default)] bg-[var(--bg-elevated)] text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Undo</span>
          </button>
        )}

        <button
          type="button"
          onClick={dismissToast}
          aria-label="Dismiss notification"
          className="inline-flex items-center justify-center w-7 h-7 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition-colors"
        >
          <X className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
