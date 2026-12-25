import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  Check,
  Compass,
  HelpCircle,
  Lightbulb,
  Pause,
  Play,
  Scale,
  Zap,
} from 'lucide-react';
import { HERO_MODES, HERO_SAMPLE_QUESTION } from '../data/heroPreview';
import { useAppStore } from '../store/useAppStore';
import type { InteractionMode } from '../types/app';
import { cn } from '../utils/cn';

const MODE_ICONS: Record<InteractionMode, typeof Zap> = {
  answer: Zap,
  coach: Compass,
  challenge: Scale,
};

interface ClaimPreviewSpanProps {
  leadText: string;
  tailWord: string;
  number: number;
  underlineStyle: string;
  textColorVar: string;
  icon: typeof Check;
  punctuation?: string;
}

function ClaimPreviewSpan({
  leadText,
  tailWord,
  number,
  underlineStyle,
  textColorVar,
  icon: Icon,
  punctuation = '',
}: ClaimPreviewSpanProps) {
  return (
    <>
      <span className="font-medium" style={{ borderBottom: underlineStyle }}>
        {leadText}{' '}
      </span>
      <span className="whitespace-nowrap">
        <span className="font-medium" style={{ borderBottom: underlineStyle }}>
          {tailWord}
          <Icon
            className="w-3.5 h-3.5 inline align-middle ml-1 mr-0.5 shrink-0"
            style={{ color: textColorVar }}
            aria-hidden="true"
          />
          <sup className="text-xs font-bold" style={{ color: textColorVar }}>
            {number}
          </sup>
        </span>
        {punctuation}
      </span>
    </>
  );
}

export function HeroDialPreview() {
  const { mode, setMode } = useAppStore();
  const prefersReducedMotion = useReducedMotion();
  const [isAutoCycling, setIsAutoCycling] = useState(true);
  const [isHoveredOrFocused, setIsHoveredOrFocused] = useState(false);
  const buttonRefs = useRef<Array<HTMLButtonElement | null>>([]);

  useEffect(() => {
    if (prefersReducedMotion || !isAutoCycling || isHoveredOrFocused) {
      return;
    }

    const timer = window.setInterval(() => {
      const current = useAppStore.getState().mode;
      const currentIndex = HERO_MODES.findIndex((item) => item.id === current);
      const nextIndex = (currentIndex + 1) % HERO_MODES.length;
      setMode(HERO_MODES[nextIndex].id);
    }, 3600);

    return () => window.clearInterval(timer);
  }, [prefersReducedMotion, isAutoCycling, isHoveredOrFocused, setMode]);

  const handleSelectMode = (nextMode: InteractionMode) => {
    setIsAutoCycling(false);
    setMode(nextMode);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
    event.preventDefault();
    const delta = event.key === 'ArrowRight' ? 1 : -1;
    const nextIndex = (index + delta + HERO_MODES.length) % HERO_MODES.length;
    setIsAutoCycling(false);
    setMode(HERO_MODES[nextIndex].id);
    buttonRefs.current[nextIndex]?.focus();
  };

  const currentMeta = HERO_MODES.find((item) => item.id === mode) ?? HERO_MODES[0];

  return (
    <div
      className="rounded-2xl border bg-surface shadow-sm overflow-hidden transition-colors duration-normal"
      style={{ borderColor: 'var(--mode-border)' }}
      onMouseEnter={() => setIsHoveredOrFocused(true)}
      onMouseLeave={() => setIsHoveredOrFocused(false)}
      onFocusCapture={() => setIsHoveredOrFocused(true)}
      onBlurCapture={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setIsHoveredOrFocused(false);
        }
      }}
    >
      {/* Preview Card Top Bar */}
      <div className="px-4 sm:px-5 py-3 border-b border-[var(--border-default)] bg-[var(--bg-elevated)] flex items-center justify-between gap-2">
        <span className="text-xs font-semibold uppercase tracking-wide text-[var(--text-secondary)]">
          Live Strategy Preview
        </span>

        {!prefersReducedMotion && (
          <button
            type="button"
            onClick={() => setIsAutoCycling((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-[var(--border-default)] bg-surface text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
            aria-label={isAutoCycling ? 'Pause mode preview cycle' : 'Play mode preview cycle'}
          >
            {isAutoCycling ? (
              <>
                <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Pause cycle</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Auto-cycle</span>
              </>
            )}
          </button>
        )}
      </div>

      <div className="p-4 sm:p-5 space-y-4">
        {/* Shared User Question */}
        <div className="flex justify-end">
          <div className="max-w-[92%] rounded-xl rounded-br-sm bg-[var(--bg-subtle)] border border-[var(--border-default)] px-3.5 py-2.5">
            <p className="text-xs font-semibold text-[var(--text-secondary)] mb-0.5">
              Same user question
            </p>
            <p className="text-[15px] font-medium text-[var(--text-primary)] m-0">
              {HERO_SAMPLE_QUESTION}
            </p>
          </div>
        </div>

        {/* Interactive Three-Position Dial */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[var(--text-secondary)]">
              Steer Dialer
            </span>
            <span className="text-xs text-[var(--text-secondary)]">
              Use click or arrow keys
            </span>
          </div>

          <div
            role="radiogroup"
            aria-label="Steer Dialer mode selector"
            className="grid grid-cols-3 gap-1.5 p-1 rounded-xl border border-[var(--border-default)] bg-[var(--bg-elevated)]"
          >
            {HERO_MODES.map((item, idx) => {
              const Icon = MODE_ICONS[item.id];
              const isSelected = mode === item.id;

              const activeStyle = isSelected
                ? {
                    backgroundColor:
                      item.id === 'answer'
                        ? 'var(--color-answer)'
                        : item.id === 'coach'
                          ? 'var(--color-coach)'
                          : 'var(--color-challenge)',
                    color:
                      item.id === 'answer'
                        ? 'var(--answer-on-fill)'
                        : item.id === 'coach'
                          ? 'var(--coach-on-fill)'
                          : 'var(--challenge-on-fill)',
                  }
                : undefined;

              return (
                <button
                  key={item.id}
                  ref={(el) => {
                    buttonRefs.current[idx] = el;
                  }}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  tabIndex={isSelected ? 0 : -1}
                  onClick={() => handleSelectMode(item.id)}
                  onKeyDown={(e) => handleKeyDown(e, idx)}
                  style={activeStyle}
                  className={cn(
                    'flex items-center justify-center gap-1.5 px-2 sm:px-3 py-2 rounded-lg text-xs sm:text-[15px] font-semibold transition-all duration-fast',
                    isSelected
                      ? 'shadow-sm'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-surface/70'
                  )}
                >
                  <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Restructured AI Response Preview */}
        <div
          className="rounded-xl border-2 bg-[var(--bg-elevated)] p-4 transition-colors duration-normal"
          style={{ borderColor: 'var(--mode-accent)' }}
          aria-live="polite"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <span
              className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-xs font-bold tracking-wide"
              style={{
                backgroundColor: 'var(--mode-tint)',
                color: 'var(--mode-text)',
                border: '1px solid var(--mode-border)',
              }}
            >
              {currentMeta.badgeText}
            </span>
            <span className="text-xs font-medium text-[var(--text-secondary)]">
              {currentMeta.priority}
            </span>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={mode}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
              transition={{ duration: 0.18, ease: [0.2, 0, 0, 1] }}
              className="space-y-3"
            >
              {mode === 'answer' && (
                <div className="space-y-3">
                  <p className="text-[15px] text-[var(--text-primary)] m-0 leading-relaxed">
                    If you enjoy programming and maths, Data Science often offers{' '}
                    <ClaimPreviewSpan
                      leadText="stronger entry-level"
                      tailWord="openings"
                      number={1}
                      underlineStyle="2px solid var(--color-answer)"
                      textColorVar="var(--answer-text)"
                      icon={Check}
                      punctuation=";"
                    />{' '}
                    Mechanical stays strong in core design, though{' '}
                    <ClaimPreviewSpan
                      leadText="long-term sector demand"
                      tailWord="varies"
                      number={2}
                      underlineStyle="2px dotted var(--color-challenge)"
                      textColorVar="var(--challenge-text)"
                      icon={HelpCircle}
                      punctuation="."
                    />{' '}
                    <ClaimPreviewSpan
                      leadText="Talk to alumni about the"
                      tailWord="curriculum"
                      number={3}
                      underlineStyle="2px dashed var(--color-coach)"
                      textColorVar="var(--coach-text)"
                      icon={Lightbulb}
                      punctuation="."
                    />
                  </p>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[var(--border-default)] text-xs text-[var(--text-secondary)]">
                    <span className="font-semibold text-[var(--text-primary)]">
                      Why: compares syllabus fit and placement sample data
                    </span>
                    <span>Labels are confidence signals, not guarantees.</span>
                  </div>
                </div>
              )}

              {mode === 'coach' && (
                <div className="space-y-3">
                  <p className="text-[15px] font-medium text-[var(--text-primary)] m-0">
                    Before I suggest anything: what matters most to you right now?
                  </p>

                  <div className="flex flex-wrap gap-2">
                    {['Job market', 'My interests', 'Cost and location'].map((chip) => (
                      <span
                        key={chip}
                        className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold border border-[var(--coach-border)] bg-[var(--coach-tint)] text-[var(--coach-text)]"
                      >
                        {chip}
                      </span>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[var(--border-default)] text-xs">
                    <span className="text-[var(--text-secondary)]">
                      Progressive hints: Hint 1 / 2 / 3 ready
                    </span>
                    <span className="font-semibold text-[var(--coach-text)] underline underline-offset-4">
                      I&apos;m stuck, explain fully
                    </span>
                  </div>
                </div>
              )}

              {mode === 'challenge' && (
                <div className="space-y-3">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wide text-[var(--challenge-text)] mb-1">
                      Assumptions I notice
                    </p>
                    <ul className="list-disc pl-5 m-0 space-y-1 text-[15px] text-[var(--text-primary)]">
                      <li>You assume entry-level Data Science demand will stay flat or grow.</li>
                      <li>You assume you will enjoy daily coding over physical lab work.</li>
                    </ul>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[var(--border-default)] text-xs">
                    <span className="text-[var(--text-secondary)]">
                      Closing check: What project excites you if pay were equal?
                    </span>
                    <span className="font-semibold text-[var(--challenge-text)]">
                      Intensity: Gentle · <strong>Firm</strong> · Tough
                    </span>
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        <p className="text-xs text-[var(--text-secondary)] m-0 flex items-center justify-between flex-wrap gap-2">
          <span>Context carries smoothly across mode switches.</span>
          <span>Click any CTA below to explore the workspace.</span>
        </p>
      </div>
    </div>
  );
}
