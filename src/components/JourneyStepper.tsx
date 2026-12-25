import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Compass,
  Scale,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import type { PersonaJourney } from '../data/journeysData';
import type { InteractionMode } from '../types/app';
import { cn } from '../utils/cn';
import { TRUST_LABEL_META } from '../utils/trustLabels';

const MODE_BADGE: Record<
  InteractionMode,
  { label: string; icon: typeof Zap; bg: string; border: string; text: string }
> = {
  answer: {
    label: 'Answer',
    icon: Zap,
    bg: 'var(--color-answer)',
    border: 'var(--answer-border)',
    text: 'var(--answer-on-fill)',
  },
  coach: {
    label: 'Coach',
    icon: Compass,
    bg: 'var(--color-coach)',
    border: 'var(--coach-border)',
    text: 'var(--coach-on-fill)',
  },
  challenge: {
    label: 'Challenge',
    icon: Scale,
    bg: 'var(--color-challenge)',
    border: 'var(--challenge-border)',
    text: 'var(--challenge-on-fill)',
  },
};

interface JourneyStepperProps {
  journey: PersonaJourney;
}

export function JourneyStepper({ journey }: JourneyStepperProps) {
  const [stepIndex, setStepIndex] = useState(0);
  const currentStage = journey.stages[stepIndex] ?? journey.stages[0];

  const claimMeta = currentStage.claimPreview
    ? TRUST_LABEL_META[currentStage.claimPreview.label]
    : null;
  const ClaimIcon = claimMeta?.icon;

  return (
    <div className="space-y-5">
      {/* Persona Summary Header */}
      <div className="rounded-2xl border border-[var(--border-default)] bg-surface p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm">
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-[var(--text-primary)] m-0">
            {journey.tabLabel}
          </h2>
          <p className="text-xs font-medium text-[var(--text-secondary)] mt-0.5 mb-1">
            {journey.roleSubtitle}
          </p>
          <p className="text-[15px] text-[var(--text-primary)] m-0">
            <strong>Goal:</strong> {journey.goal}
          </p>
        </div>

        <Link
          to="/chat"
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl border border-[var(--border-default)] bg-[var(--bg-elevated)] text-xs sm:text-[14px] font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] transition-colors shrink-0"
        >
          <span>Open in Chat</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </Link>
      </div>

      {/* 5-Stage Horizontal Stepper */}
      <nav aria-label={`${journey.tabLabel} 5-stage stepper`}>
        <ol className="m-0 p-0 list-none grid grid-cols-2 sm:grid-cols-5 gap-2">
          {journey.stages.map((st, idx) => {
            const active = idx === stepIndex;
            const completed = idx < stepIndex;
            return (
              <li key={st.stage}>
                <button
                  type="button"
                  onClick={() => setStepIndex(idx)}
                  aria-current={active ? 'step' : undefined}
                  className={cn(
                    'w-full text-left p-3 rounded-xl border transition-colors',
                    active
                      ? 'bg-[var(--mode-tint)] border-[var(--mode-accent)] shadow-sm'
                      : completed
                        ? 'bg-surface border-[var(--border-strong)] text-[var(--text-primary)]'
                        : 'bg-[var(--bg-elevated)] border-[var(--border-default)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  )}
                >
                  <div className="text-xs font-bold uppercase tracking-wide">
                    Stage {idx + 1}
                  </div>
                  <div className="text-[15px] font-semibold text-[var(--text-primary)] mt-0.5">
                    {st.stage}
                  </div>
                </button>
              </li>
            );
          })}
        </ol>
      </nav>

      {/* Active Stage Mini Live Demo + Caption */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Mini Live Demo (Read-only/Scripted Component Reuse) */}
        <div
          className="lg:col-span-7 rounded-2xl border-2 bg-surface p-4 sm:p-5 space-y-4 shadow-sm"
          style={{ borderColor: MODE_BADGE[currentStage.activeMode].border }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--border-default)]">
            <span className="text-xs font-bold uppercase tracking-wide text-[var(--text-secondary)]">
              Mini Live Demo · {currentStage.stage}
            </span>

            {/* Read-only Dial Indicator */}
            <div
              className="inline-flex items-center gap-1 p-1 rounded-lg border border-[var(--border-default)] bg-[var(--bg-elevated)]"
              aria-label={`Dial state: ${MODE_BADGE[currentStage.activeMode].label}`}
            >
              {(['answer', 'coach', 'challenge'] as InteractionMode[]).map(
                (m) => {
                  const cfg = MODE_BADGE[m];
                  const Icon = cfg.icon;
                  const isCurrent = m === currentStage.activeMode;
                  return (
                    <span
                      key={m}
                      className={cn(
                        'inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-semibold',
                        !isCurrent && 'text-[var(--text-secondary)]'
                      )}
                      style={
                        isCurrent
                          ? { backgroundColor: cfg.bg, color: cfg.text }
                          : undefined
                      }
                    >
                      <Icon className="w-3 h-3" aria-hidden="true" />
                      <span>{cfg.label}</span>
                    </span>
                  );
                }
              )}
            </div>
          </div>

          {/* Prompt / Event Pill */}
          <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-subtle)] px-3.5 py-2.5 text-[15px] text-[var(--text-primary)] font-medium">
            {currentStage.userPrompt}
          </div>

          {/* Mode-structured Mini Card */}
          <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-elevated)] p-4 space-y-3">
            <h3 className="text-base font-bold text-[var(--text-primary)] m-0">
              {currentStage.demoHeading}
            </h3>
            <p className="text-[15px] text-[var(--text-secondary)] m-0 leading-relaxed">
              {currentStage.demoBody}
            </p>

            {currentStage.chips && (
              <div className="flex flex-wrap gap-2">
                {currentStage.chips.map((chip) => (
                  <span
                    key={chip}
                    className="px-2.5 py-1 rounded-full text-xs font-semibold border border-[var(--coach-border)] bg-[var(--coach-tint)] text-[var(--coach-text)]"
                  >
                    {chip}
                  </span>
                ))}
              </div>
            )}

            {currentStage.claimPreview && claimMeta && ClaimIcon && (
              <div className="rounded-lg border border-[var(--border-default)] bg-surface p-3 space-y-1.5">
                <p className="text-[15px] text-[var(--text-primary)] m-0">
                  <span
                    style={{
                      textDecorationLine: 'underline',
                      textDecorationStyle: claimMeta.underlineStyle,
                      textDecorationColor: claimMeta.underlineColorVar,
                      textDecorationThickness: '2px',
                      textUnderlineOffset: '4px',
                    }}
                  >
                    {currentStage.claimPreview.text}
                  </span>{' '}
                  <ClaimIcon
                    className="w-3.5 h-3.5 inline align-middle"
                    style={{ color: claimMeta.textColorVar }}
                    aria-hidden="true"
                  />
                </p>
                <p className="text-xs text-[var(--text-secondary)] m-0">
                  {currentStage.claimPreview.note}
                </p>
              </div>
            )}

            {currentStage.authorityNote && (
              <div className="flex items-center gap-2 text-xs font-semibold text-[var(--coach-text)] pt-1">
                <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{currentStage.authorityNote}</span>
              </div>
            )}
          </div>
        </div>

        {/* Feature Caption & Step Navigation */}
        <div className="lg:col-span-5 rounded-2xl border border-[var(--border-default)] bg-surface p-4 sm:p-5 flex flex-col justify-between gap-4 shadow-sm">
          <div className="space-y-3">
            <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold border border-[var(--border-default)] bg-[var(--bg-elevated)] text-[var(--text-primary)]">
              Feature used: {currentStage.featureUsed}
            </span>

            <h3 className="text-lg font-bold text-[var(--text-primary)] m-0">
              Stage {stepIndex + 1} of {journey.stages.length}: {currentStage.stage}
            </h3>

            <p className="text-[15px] text-[var(--text-secondary)] m-0 leading-relaxed">
              {currentStage.caption}
            </p>
          </div>

          <div className="flex items-center justify-between gap-3 pt-3 border-t border-[var(--border-default)]">
            <button
              type="button"
              disabled={stepIndex === 0}
              onClick={() => setStepIndex((prev) => Math.max(0, prev - 1))}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[var(--border-default)] bg-[var(--bg-elevated)] text-xs sm:text-[14px] font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] disabled:opacity-45 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronLeft className="w-4 h-4" aria-hidden="true" />
              <span>Previous</span>
            </button>

            <button
              type="button"
              disabled={stepIndex === journey.stages.length - 1}
              onClick={() =>
                setStepIndex((prev) =>
                  Math.min(journey.stages.length - 1, prev + 1)
                )
              }
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs sm:text-[14px] font-semibold disabled:opacity-45 disabled:cursor-not-allowed transition-opacity"
              style={{
                backgroundColor: 'var(--btn-primary-bg)',
                color: 'var(--btn-primary-text)',
              }}
            >
              <span>Next stage</span>
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
