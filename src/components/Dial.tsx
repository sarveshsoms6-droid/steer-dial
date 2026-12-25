import { useRef, type KeyboardEvent } from 'react';
import { Compass, Scale, Zap } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import type { ChallengeIntensity, InteractionMode } from '../types/app';
import { cn } from '../utils/cn';

const DIAL_OPTIONS: Array<{
  id: InteractionMode;
  label: string;
  description: string;
  icon: typeof Zap;
}> = [
  {
    id: 'answer',
    label: 'Answer',
    description: 'Direct concise solution',
    icon: Zap,
  },
  {
    id: 'coach',
    label: 'Coach',
    description: 'Guiding questions & hints',
    icon: Compass,
  },
  {
    id: 'challenge',
    label: 'Challenge',
    description: 'Surface assumptions & test reasoning',
    icon: Scale,
  },
];

const INTENSITY_LEVELS: Array<{ value: ChallengeIntensity; label: string }> = [
  { value: 'gentle', label: 'Gentle' },
  { value: 'firm', label: 'Firm' },
  { value: 'tough', label: 'Tough' },
];

export function Dial() {
  const { mode, intensity, switchModeWithToast, setIntensity } = useAppStore();
  const radioRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
    event.preventDefault();
    const delta = event.key === 'ArrowRight' ? 1 : -1;
    const nextIndex = (index + delta + DIAL_OPTIONS.length) % DIAL_OPTIONS.length;
    const nextOption = DIAL_OPTIONS[nextIndex];
    switchModeWithToast(nextOption.id);
    radioRefs.current[nextIndex]?.focus();
  };

  const intensityIndex = Math.max(
    0,
    INTENSITY_LEVELS.findIndex((item) => item.value === intensity)
  );

  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <div
        role="radiogroup"
        aria-label="Steer Dialer"
        className="grid grid-cols-3 gap-1 p-1 rounded-xl border border-[var(--border-default)] bg-[var(--bg-elevated)] shrink-0"
      >
        {DIAL_OPTIONS.map((option, idx) => {
          const Icon = option.icon;
          const isSelected = mode === option.id;

          const activeStyle = isSelected
            ? {
                backgroundColor:
                  option.id === 'answer'
                    ? 'var(--color-answer)'
                    : option.id === 'coach'
                      ? 'var(--color-coach)'
                      : 'var(--color-challenge)',
                color:
                  option.id === 'answer'
                    ? 'var(--answer-on-fill)'
                    : option.id === 'coach'
                      ? 'var(--coach-on-fill)'
                      : 'var(--challenge-on-fill)',
              }
            : undefined;

          return (
            <button
              key={option.id}
              ref={(el) => {
                radioRefs.current[idx] = el;
              }}
              type="button"
              role="radio"
              aria-checked={isSelected}
              aria-label={`${option.label}: ${option.description}`}
              tabIndex={isSelected ? 0 : -1}
              onClick={() => switchModeWithToast(option.id)}
              onKeyDown={(e) => handleKeyDown(e, idx)}
              style={activeStyle}
              className={cn(
                'flex items-center justify-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs sm:text-[14px] font-semibold transition-colors duration-fast whitespace-nowrap',
                isSelected
                  ? 'shadow-sm'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-surface/80'
              )}
            >
              <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{option.label}</span>
            </button>
          );
        })}
      </div>

      {mode === 'challenge' && (
        <div
          className="flex items-center gap-2.5 px-3 py-1.5 rounded-xl border bg-[var(--challenge-tint)]"
          style={{ borderColor: 'var(--challenge-border)' }}
        >
          <label
            htmlFor="challenge-intensity-slider"
            className="text-xs font-semibold text-[var(--challenge-text)] whitespace-nowrap"
          >
            Intensity
          </label>
          <div className="flex flex-col gap-0.5 min-w-[140px]">
            <input
              id="challenge-intensity-slider"
              type="range"
              min={0}
              max={2}
              step={1}
              value={intensityIndex}
              aria-label="Challenge intensity"
              aria-valuetext={INTENSITY_LEVELS[intensityIndex]?.label ?? 'Firm'}
              onChange={(e) => {
                const idx = Number(e.target.value);
                const level = INTENSITY_LEVELS[idx];
                if (level) setIntensity(level.value);
              }}
              className="w-full h-1.5 rounded-lg cursor-pointer accent-[#E0782B]"
            />
            <div className="flex items-center justify-between gap-1">
              {INTENSITY_LEVELS.map((level) => (
                <button
                  key={level.value}
                  type="button"
                  onClick={() => setIntensity(level.value)}
                  className={cn(
                    'text-xs leading-none py-0.5 px-1 rounded transition-colors',
                    intensity === level.value
                      ? 'font-bold text-[var(--challenge-text)] underline underline-offset-2'
                      : 'font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  )}
                >
                  {level.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
