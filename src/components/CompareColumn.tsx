import { useEffect, useState } from 'react';
import { ChevronDown, ChevronUp, Compass, MessageSquare, Scale, Zap } from 'lucide-react';
import type { ComparePreset } from '../data/compareData';
import { cn } from '../utils/cn';

export type CompareColumnKind = 'conventional' | 'answer' | 'coach' | 'challenge';

interface CompareColumnProps {
  kind: CompareColumnKind;
  preset: ComparePreset;
}

const COLUMN_META: Record<
  CompareColumnKind,
  {
    title: string;
    aiPriority: string;
    userNext: string;
    borderStyle: string;
    badgeBg: string;
    badgeText: string;
    icon: typeof MessageSquare;
  }
> = {
  conventional: {
    title: 'Conventional chatbot',
    aiPriority: 'Deliver one fluent all-in-one reply without exposing uncertainty.',
    userNext: 'Reads a single block of text and has to guess which parts to verify.',
    borderStyle: 'var(--border-default)',
    badgeBg: 'var(--bg-subtle)',
    badgeText: 'var(--text-secondary)',
    icon: MessageSquare,
  },
  answer: {
    title: 'Answer',
    aiPriority: 'Deliver a concise, direct solution with claim-level signals.',
    userNext: 'Checks claim cues, opens Why if needed, or switches modes.',
    borderStyle: 'var(--answer-border)',
    badgeBg: 'var(--answer-tint)',
    badgeText: 'var(--answer-text)',
    icon: Zap,
  },
  coach: {
    title: 'Coach',
    aiPriority: "Develop the user's own understanding step by step.",
    userNext: 'Picks a focus chip, reveals hints as needed, or exits via "I\'m stuck".',
    borderStyle: 'var(--coach-border)',
    badgeBg: 'var(--coach-tint)',
    badgeText: 'var(--coach-text)',
    icon: Compass,
  },
  challenge: {
    title: 'Challenge',
    aiPriority: 'Surface hidden assumptions and examine reasoning.',
    userNext: 'Reviews counter-arguments, gathers missing evidence, or revises.',
    borderStyle: 'var(--challenge-border)',
    badgeBg: 'var(--challenge-tint)',
    badgeText: 'var(--challenge-text)',
    icon: Scale,
  },
};

export function CompareColumn({ kind, preset }: CompareColumnProps) {
  const meta = COLUMN_META[kind];
  const Icon = meta.icon;

  const [whyOpen, setWhyOpen] = useState(false);
  const [revealedHints, setRevealedHints] = useState(0);
  const [selectedChip, setSelectedChip] = useState<string | null>(null);
  const [showStuckAnswer, setShowStuckAnswer] = useState(false);

  useEffect(() => {
    setWhyOpen(false);
    setRevealedHints(0);
    setSelectedChip(null);
    setShowStuckAnswer(false);
  }, [preset.id, preset.prompt]);

  return (
    <article
      aria-label={`${meta.title} comparison column`}
      className="rounded-2xl border-2 bg-surface flex flex-col justify-between overflow-hidden shadow-sm h-full"
      style={{ borderColor: meta.borderStyle }}
    >
      <div>
        {/* Column Header */}
        <div className="px-4 py-3 border-b border-[var(--border-default)] bg-[var(--bg-elevated)] flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span
              className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0"
              style={{
                backgroundColor: meta.badgeBg,
                color: meta.badgeText,
              }}
            >
              <Icon className="w-4 h-4" aria-hidden="true" />
            </span>
            <h2 className="text-base font-bold text-[var(--text-primary)] m-0">
              {meta.title}
            </h2>
          </div>

          {kind === 'conventional' && (
            <span className="text-xs font-medium text-[var(--text-secondary)]">
              Baseline
            </span>
          )}
        </div>

        {/* Column Body */}
        <div className="p-4 space-y-3">
          {kind === 'conventional' && (
            <p className="text-[15px] text-[var(--text-primary)] m-0 leading-relaxed">
              {preset.conventionalText}
            </p>
          )}

          {kind === 'answer' && (
            <div className="space-y-3">
              <p className="text-[15px] text-[var(--text-primary)] m-0 leading-relaxed">
                {preset.answer.text}
              </p>

              <ul className="m-0 pl-4 list-disc space-y-1 text-xs text-[var(--text-secondary)]">
                {preset.answer.claimsSummary.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>

              <div className="pt-1 border-t border-[var(--border-default)]">
                <button
                  type="button"
                  aria-expanded={whyOpen}
                  onClick={() => setWhyOpen((prev) => !prev)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--answer-text)] hover:underline"
                >
                  <span>Why</span>
                  {whyOpen ? (
                    <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                </button>
                {whyOpen && (
                  <p className="mt-2 text-xs text-[var(--text-secondary)] bg-[var(--bg-elevated)] p-2.5 rounded-lg border border-[var(--border-default)] m-0 leading-relaxed">
                    {preset.answer.why}
                  </p>
                )}
              </div>
            </div>
          )}

          {kind === 'coach' && (
            <div className="space-y-3">
              <p className="text-[15px] font-medium text-[var(--text-primary)] m-0 leading-relaxed">
                {preset.coach.guidingQuestion}
              </p>

              <div className="flex flex-wrap gap-1.5">
                {preset.coach.chips.map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => {
                      setSelectedChip(chip);
                      setRevealedHints((prev) => Math.max(1, prev));
                    }}
                    className={cn(
                      'px-2.5 py-1 rounded-full text-xs font-semibold border transition-colors',
                      selectedChip === chip
                        ? 'bg-[var(--color-coach)] text-[var(--coach-on-fill)] border-[var(--color-coach)]'
                        : 'bg-[var(--coach-tint)] text-[var(--coach-text)] border-[var(--coach-border)]'
                    )}
                  >
                    {chip}
                  </button>
                ))}
              </div>

              {revealedHints > 0 && (
                <div className="space-y-1.5">
                  {preset.coach.hints.slice(0, revealedHints).map((hint, idx) => (
                    <div
                      key={idx}
                      className="rounded-lg border border-[var(--coach-border)] bg-[var(--coach-tint)] px-2.5 py-2 text-xs text-[var(--text-primary)] leading-relaxed"
                    >
                      {hint}
                    </div>
                  ))}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[var(--border-default)]">
                <button
                  type="button"
                  disabled={revealedHints >= preset.coach.hints.length}
                  onClick={() =>
                    setRevealedHints((prev) =>
                      Math.min(preset.coach.hints.length, prev + 1)
                    )
                  }
                  className="px-2.5 py-1 rounded-lg border border-[var(--border-default)] bg-[var(--bg-elevated)] text-xs font-semibold text-[var(--text-primary)] disabled:opacity-50"
                >
                  {revealedHints >= preset.coach.hints.length
                    ? 'All hints shown'
                    : `Hint ${revealedHints + 1}`}
                </button>

                <button
                  type="button"
                  onClick={() => setShowStuckAnswer((prev) => !prev)}
                  className="text-xs font-semibold text-[var(--coach-text)] hover:underline"
                >
                  {showStuckAnswer ? 'Hide full answer' : "I'm stuck"}
                </button>
              </div>

              {showStuckAnswer && (
                <div className="rounded-lg border border-[var(--answer-border)] bg-[var(--answer-tint)] p-2.5 text-xs text-[var(--text-primary)] leading-relaxed">
                  {preset.coach.fullExplanation}
                </div>
              )}
            </div>
          )}

          {kind === 'challenge' && (
            <div className="space-y-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-wide text-[var(--challenge-text)] mb-1">
                  Assumptions I notice
                </p>
                <ul className="list-disc pl-4 m-0 space-y-1 text-xs sm:text-[15px] text-[var(--text-primary)]">
                  {preset.challenge.assumptions.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </div>

              <div>
                <p className="text-xs font-bold uppercase tracking-wide text-[var(--challenge-text)] mb-1">
                  Counter-argument
                </p>
                <p className="text-xs sm:text-[15px] text-[var(--text-primary)] m-0 leading-relaxed">
                  {preset.challenge.counterArgument}
                </p>
              </div>

              <div>
                <p className="text-xs font-bold uppercase tracking-wide text-[var(--challenge-text)] mb-1">
                  What would change my mind
                </p>
                <p className="text-xs text-[var(--text-secondary)] m-0 leading-relaxed">
                  {preset.challenge.changeMind}
                </p>
              </div>

              <p className="text-xs sm:text-[15px] font-medium text-[var(--text-primary)] m-0 pt-2 border-t border-[var(--border-default)]">
                {preset.challenge.closingQuestion}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Column Captions Footer */}
      <footer className="px-4 py-3 border-t border-[var(--border-default)] bg-[var(--bg-elevated)] space-y-1.5 text-xs">
        <div>
          <span className="font-bold text-[var(--text-primary)]">AI priority: </span>
          <span className="text-[var(--text-secondary)]">{meta.aiPriority}</span>
        </div>
        <div>
          <span className="font-bold text-[var(--text-primary)]">
            What the user does next:{' '}
          </span>
          <span className="text-[var(--text-secondary)]">{meta.userNext}</span>
        </div>
      </footer>
    </article>
  );
}
