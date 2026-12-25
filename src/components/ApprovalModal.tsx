import { useEffect, useState } from 'react';
import { MailCheck, Pencil, ShieldAlert, X } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';

export function ApprovalModal() {
  const { pendingApproval, approvePendingAction, cancelPendingAction } =
    useAppStore();
  const [isEditing, setIsEditing] = useState(false);
  const [draftBody, setDraftBody] = useState('');

  useEffect(() => {
    if (pendingApproval) {
      setDraftBody(pendingApproval.draftBody);
      setIsEditing(false);
    }
  }, [pendingApproval]);

  useEffect(() => {
    if (!pendingApproval) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        cancelPendingAction();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [pendingApproval, cancelPendingAction]);

  if (!pendingApproval) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="approval-modal-title"
    >
      <div
        className="absolute inset-0 bg-black/50"
        onClick={cancelPendingAction}
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-lg rounded-2xl border border-[var(--border-default)] bg-surface shadow-xl overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 border-b border-[var(--border-default)] bg-[var(--bg-elevated)] flex items-start justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <ShieldAlert
              className="w-5 h-5 shrink-0 mt-0.5"
              style={{ color: 'var(--challenge-text)' }}
              aria-hidden="true"
            />
            <div>
              <h2
                id="approval-modal-title"
                className="text-lg font-bold text-[var(--text-primary)] m-0"
              >
                {pendingApproval.title}
              </h2>
              <p className="text-xs text-[var(--text-secondary)] mt-0.5 mb-0">
                Human approval checkpoint · Consequential action
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={cancelPendingAction}
            aria-label="Cancel approval"
            className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4">
          <p className="text-[15px] text-[var(--text-primary)] m-0 leading-relaxed">
            {pendingApproval.summary}
          </p>

          <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-elevated)] p-3.5 space-y-2 text-xs">
            <div>
              <span className="font-semibold text-[var(--text-secondary)]">
                Recipient:{' '}
              </span>
              <span className="font-medium text-[var(--text-primary)]">
                {pendingApproval.recipient}
              </span>
            </div>
            <div>
              <span className="font-semibold text-[var(--text-secondary)]">
                Subject:{' '}
              </span>
              <span className="font-medium text-[var(--text-primary)]">
                {pendingApproval.subject}
              </span>
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="approval-draft-editor"
              className="block text-xs font-bold uppercase tracking-wide text-[var(--text-secondary)]"
            >
              Email draft preview
            </label>
            {isEditing ? (
              <textarea
                id="approval-draft-editor"
                rows={7}
                value={draftBody}
                onChange={(e) => setDraftBody(e.target.value)}
                className="w-full rounded-xl border border-[var(--border-strong)] bg-surface p-3 text-[15px] text-[var(--text-primary)] leading-relaxed focus:outline-none focus:ring-2 focus:ring-[var(--focus-ring)]"
              />
            ) : (
              <pre
                id="approval-draft-editor"
                className="m-0 rounded-xl border border-[var(--border-default)] bg-[var(--bg-elevated)] p-3 text-[15px] font-sans text-[var(--text-primary)] whitespace-pre-wrap leading-relaxed max-h-52 overflow-y-auto"
              >
                {draftBody}
              </pre>
            )}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="px-5 py-3.5 border-t border-[var(--border-default)] bg-[var(--bg-elevated)] flex flex-wrap items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={cancelPendingAction}
            className="px-4 py-2 rounded-lg border border-[var(--border-default)] bg-surface text-xs sm:text-[15px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] transition-colors"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={() => setIsEditing((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[var(--border-default)] bg-surface text-xs sm:text-[15px] font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] transition-colors"
          >
            <Pencil className="w-4 h-4" aria-hidden="true" />
            <span>{isEditing ? 'Done editing' : 'Edit'}</span>
          </button>

          <button
            type="button"
            onClick={() => approvePendingAction(draftBody)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs sm:text-[15px] font-semibold shadow-sm transition-opacity hover:opacity-90"
            style={{
              backgroundColor: 'var(--btn-primary-bg)',
              color: 'var(--btn-primary-text)',
            }}
          >
            <MailCheck className="w-4 h-4" aria-hidden="true" />
            <span>Approve</span>
          </button>
        </div>
      </div>
    </div>
  );
}
