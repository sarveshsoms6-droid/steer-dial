import { CheckCircle2, Sparkles, X } from 'lucide-react';
import type { ModeSuggestionResult } from '../ai/demoEngine';
import type { InteractionMode } from '../types/app';

interface ModeSuggestionProps {
  suggestion: ModeSuggestionResult | null;
  onSwitch: () => void;
  onDismiss: () => void;
}

const SUGGESTION_STYLES: Record<
  InteractionMode,
  { bg: string; border: string; text: string }
> = {
  answer: {
    bg: 'var(--answer-tint)',
    border: 'var(--answer-border)',
    text: 'var(--answer-text)',
  },
  coach: {
    bg: 'var(--coach-tint)',
    border: 'var(--coach-border)',
    text: 'var(--coach-text)',
  },
  challenge: {
    bg: 'var(--challenge-tint)',
    border: 'var(--challenge-border)',
    text: 'var(--challenge-text)',
  },
};

export function ModeSuggestion({
  suggestion,
  onSwitch,
  onDismiss,
}: ModeSuggestionProps) {
  if (!suggestion) return null;

  const badgeColors = SUGGESTION_STYLES[suggestion.suggestedMode];

  return (
    <div
      role="status"
      aria-live="polite"
      className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-xl border text-xs sm:text-[14px]"
      style={{
        backgroundColor: badgeColors.bg,
        borderColor: badgeColors.border,
      }}
    >
      <div className="flex items-center gap-2 min-w-0">
        {suggestion.alreadyActive ? (
          <CheckCircle2
            className="w-4 h-4 shrink-0"
            style={{ color: badgeColors.text }}
            aria-hidden="true"
          />
        ) : (
          <Sparkles
            className="w-4 h-4 shrink-0"
            style={{ color: badgeColors.text }}
            aria-hidden="true"
          />
        )}
        <span className="font-medium text-[var(--text-primary)]">
          {suggestion.reason}
        </span>
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        {!suggestion.alreadyActive && (
          <button
            type="button"
            onClick={onSwitch}
            className="px-2.5 py-1 rounded-lg text-xs font-semibold border bg-surface text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition-colors"
            style={{ borderColor: badgeColors.border }}
          >
            Switch
          </button>
        )}
        <button
          type="button"
          onClick={onDismiss}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-surface/70 transition-colors"
        >
          <span>Not now</span>
          <X className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
