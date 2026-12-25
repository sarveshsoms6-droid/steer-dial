import { useEffect, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Flag,
  Info,
  ListChecks,
  RotateCcw,
  X,
} from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { cn } from '../utils/cn';
import { TRUST_LABEL_META } from '../utils/trustLabels';

const FLAG_REASONS = [
  'Wrong label',
  "Source doesn't support it",
  'Outdated',
  'Other',
] as const;

function getClaimTextFromMessages(
  claimId: string,
  messages: ReturnType<typeof useAppStore.getState>['messages']
): string {
  for (const msg of messages) {
    for (const seg of msg.segments) {
      if (seg.claimId === claimId) {
        return seg.text;
      }
    }
  }
  return '';
}

function InspectorBody({ onClose }: { onClose: () => void }) {
  const {
    claims,
    messages,
    selectedClaimId,
    lastFlagUndo,
    flagClaim,
    undoLastFlag,
  } = useAppStore();

  const [reasoningOpen, setReasoningOpen] = useState(true);
  const [sourcesOpen, setSourcesOpen] = useState(true);
  const [flagFormOpen, setFlagFormOpen] = useState(false);
  const [selectedReason, setSelectedReason] = useState<string>(FLAG_REASONS[0]);
  const [tooltipOpen, setTooltipOpen] = useState(false);

  useEffect(() => {
    setFlagFormOpen(false);
    setSelectedReason(FLAG_REASONS[0]);
  }, [selectedClaimId]);

  if (!selectedClaimId) return null;
  const claim = claims[selectedClaimId];
  if (!claim) return null;

  const meta = TRUST_LABEL_META[claim.label];
  const LabelIcon = meta.icon;
  const claimText = getClaimTextFromMessages(claim.id, messages);
  const isFeedbackLoggedForClaim = lastFlagUndo?.claimId === claim.id;

  const handleFlagSubmit = () => {
    flagClaim(claim.id, selectedReason);
    setFlagFormOpen(false);
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="px-4 py-3 border-b border-[var(--border-default)] bg-[var(--bg-elevated)] flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <h2 className="text-base font-bold text-[var(--text-primary)] m-0">
            Trust Inspector
          </h2>
          <button
            type="button"
            onClick={() => setTooltipOpen((prev) => !prev)}
            aria-expanded={tooltipOpen}
            aria-label="About trust labels"
            title="Labels are confidence signals, not guarantees."
            className="inline-flex items-center justify-center w-6 h-6 rounded-full text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] transition-colors"
          >
            <Info className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close Trust Inspector"
          className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] transition-colors"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>

      {/* Explicit Confidence Signal Note */}
      <div
        className={cn(
          'px-4 py-2 border-b border-[var(--border-default)] text-xs text-[var(--text-secondary)] bg-[var(--bg-elevated)]/60',
          tooltipOpen ? 'font-semibold text-[var(--text-primary)]' : ''
        )}
      >
        Labels are confidence signals, not guarantees.
      </div>

      {/* Scrollable Inspector Body */}
      <div className="p-4 space-y-4 chat-scrollbar flex-1">
        {/* Claim Text */}
        <div className="space-y-1">
          <p className="text-xs font-semibold uppercase tracking-wide text-[var(--text-secondary)] m-0">
            Selected claim
          </p>
          <blockquote className="m-0 rounded-xl border border-[var(--border-default)] bg-[var(--bg-elevated)] p-3 text-[15px] font-medium text-[var(--text-primary)] leading-relaxed">
            &ldquo;{claimText}&rdquo;
          </blockquote>
        </div>

        {/* Label + Confidence + Why */}
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold border"
              style={{
                backgroundColor: meta.tintVar,
                color: meta.textColorVar,
                borderColor: meta.underlineColorVar,
              }}
            >
              <LabelIcon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{meta.labelText}</span>
            </span>

            <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border border-[var(--border-default)] bg-[var(--bg-elevated)] text-[var(--text-primary)]">
              Confidence: {claim.confidence}
            </span>
          </div>

          <p className="text-[15px] text-[var(--text-secondary)] m-0 leading-relaxed">
            {claim.whyLabeled}
          </p>
        </div>

        {/* Inspector Actions */}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            aria-expanded={reasoningOpen}
            onClick={() => setReasoningOpen((prev) => !prev)}
            className={cn(
              'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors',
              reasoningOpen
                ? 'bg-[var(--bg-subtle)] border-[var(--border-strong)] text-[var(--text-primary)]'
                : 'bg-[var(--bg-elevated)] border-[var(--border-default)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            )}
          >
            <ListChecks className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{reasoningOpen ? 'Hide reasoning' : 'Show reasoning'}</span>
          </button>

          <button
            type="button"
            aria-expanded={sourcesOpen}
            onClick={() => setSourcesOpen((prev) => !prev)}
            className={cn(
              'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors',
              sourcesOpen
                ? 'bg-[var(--bg-subtle)] border-[var(--border-strong)] text-[var(--text-primary)]'
                : 'bg-[var(--bg-elevated)] border-[var(--border-default)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            )}
          >
            <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{sourcesOpen ? 'Close sources' : 'Open sources'}</span>
          </button>

          <button
            type="button"
            aria-expanded={flagFormOpen}
            onClick={() => setFlagFormOpen((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors"
            style={{
              backgroundColor: 'var(--alert-tint)',
              borderColor: 'var(--color-alert)',
              color: 'var(--alert-text)',
            }}
          >
            <Flag className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Flag this label</span>
          </button>
        </div>

        {/* Feedback Logged Banner + Undo */}
        {isFeedbackLoggedForClaim && (
          <div
            role="status"
            aria-live="polite"
            className="flex items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-xs"
            style={{
              backgroundColor: 'var(--trust-tint)',
              borderColor: 'var(--color-trust)',
              color: 'var(--trust-text)',
            }}
          >
            <div className="flex items-center gap-1.5 font-semibold">
              <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Feedback logged</span>
            </div>

            <button
              type="button"
              onClick={undoLastFlag}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[var(--border-default)] bg-surface text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition-colors"
            >
              <RotateCcw className="w-3 h-3" aria-hidden="true" />
              <span>Undo</span>
            </button>
          </div>
        )}

        {/* Flag Reason Form */}
        {flagFormOpen && (
          <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-elevated)] p-3.5 space-y-3">
            <p className="text-xs font-bold uppercase tracking-wide text-[var(--text-primary)] m-0">
              Choose a reason to flag
            </p>
            <div className="space-y-2" role="radiogroup" aria-label="Flag reason">
              {FLAG_REASONS.map((reason) => (
                <label
                  key={reason}
                  className="flex items-center gap-2.5 text-[15px] text-[var(--text-primary)] cursor-pointer"
                >
                  <input
                    type="radio"
                    name="flag-reason"
                    value={reason}
                    checked={selectedReason === reason}
                    onChange={() => setSelectedReason(reason)}
                    className="w-4 h-4 accent-[#C9355B]"
                  />
                  <span>{reason}</span>
                </label>
              ))}
            </div>
            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={handleFlagSubmit}
                className="px-3.5 py-1.5 rounded-lg text-xs font-semibold"
                style={{
                  backgroundColor: 'var(--color-alert)',
                  color: 'var(--color-white)',
                }}
              >
                Submit flag
              </button>
              <button
                type="button"
                onClick={() => setFlagFormOpen(false)}
                className="px-3 py-1.5 rounded-lg border border-[var(--border-default)] bg-surface text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* Reasoning Steps */}
        {reasoningOpen && (
          <section aria-label="Reasoning steps" className="space-y-1.5">
            <h3 className="text-xs font-bold uppercase tracking-wide text-[var(--text-secondary)] m-0">
              Reasoning steps
            </h3>
            <ul className="list-disc pl-5 m-0 space-y-1.5 text-[15px] text-[var(--text-primary)] leading-relaxed">
              {claim.reasoning.map((step, i) => (
                <li key={i}>{step}</li>
              ))}
            </ul>
          </section>
        )}

        {/* Sources */}
        {sourcesOpen && (
          <section aria-label="Sample sources" className="space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wide text-[var(--text-secondary)] m-0">
              Sources (sample placeholders)
            </h3>
            <div className="space-y-2">
              {claim.sources.map((src, i) => (
                <div
                  key={i}
                  className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-elevated)] p-3 space-y-1"
                >
                  <p className="text-[15px] font-semibold text-[var(--text-primary)] m-0">
                    {src.title}
                  </p>
                  <p className="text-xs text-[var(--text-secondary)] m-0 leading-relaxed">
                    {src.note}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

export function Inspector() {
  const { selectedClaimId, selectClaim } = useAppStore();

  useEffect(() => {
    if (!selectedClaimId) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        selectClaim(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedClaimId, selectClaim]);

  if (!selectedClaimId) return null;

  return (
    <>
      {/* Desktop Right Inspector Panel */}
      <aside
        aria-label="Trust Inspector panel"
        className="hidden lg:flex lg:col-span-4 lg:sticky lg:top-20 rounded-2xl border border-[var(--border-default)] bg-surface shadow-sm flex-col overflow-hidden max-h-[calc(100vh-6rem)]"
      >
        <InspectorBody onClose={() => selectClaim(null)} />
      </aside>

      {/* Mobile / Tablet Bottom Sheet */}
      <div
        className="lg:hidden fixed inset-0 z-50 flex flex-col justify-end"
        role="dialog"
        aria-modal="true"
        aria-label="Trust Inspector"
      >
        <div
          className="absolute inset-0 bg-black/45"
          onClick={() => selectClaim(null)}
          aria-hidden="true"
        />
        <div className="relative z-10 rounded-t-2xl border-t border-[var(--border-default)] bg-surface shadow-xl max-h-[82vh] flex flex-col overflow-hidden">
          <div className="flex justify-center pt-2 pb-1" aria-hidden="true">
            <span className="w-10 h-1 rounded-full bg-[var(--border-strong)]" />
          </div>
          <InspectorBody onClose={() => selectClaim(null)} />
        </div>
      </div>
    </>
  );
}
