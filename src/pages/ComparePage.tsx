import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { CompareColumn, type CompareColumnKind } from '../components/CompareColumn';
import {
  buildCustomComparePreset,
  COMPARE_PRESETS,
  type ComparePreset,
} from '../data/compareData';
import { cn } from '../utils/cn';

const COLUMNS: Array<{ kind: CompareColumnKind; shortLabel: string }> = [
  { kind: 'conventional', shortLabel: 'Conventional' },
  { kind: 'answer', shortLabel: 'Answer' },
  { kind: 'coach', shortLabel: 'Coach' },
  { kind: 'challenge', shortLabel: 'Challenge' },
];

export function ComparePage() {
  const [activePreset, setActivePreset] = useState<ComparePreset>(
    COMPARE_PRESETS[0]
  );
  const [promptInput, setPromptInput] = useState(COMPARE_PRESETS[0].prompt);
  const [mobileTab, setMobileTab] = useState<CompareColumnKind>('conventional');

  const handleSelectPreset = (preset: ComparePreset) => {
    setActivePreset(preset);
    setPromptInput(preset.prompt);
  };

  const handleSubmitPrompt = (event: FormEvent) => {
    event.preventDefault();
    if (!promptInput.trim()) return;
    const matched = COMPARE_PRESETS.find(
      (p) => p.prompt.toLowerCase() === promptInput.trim().toLowerCase()
    );
    setActivePreset(matched ?? buildCustomComparePreset(promptInput));
  };

  return (
    <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)] m-0">
            Compare Modes Side by Side
          </h1>
          <p className="text-[15px] text-[var(--text-secondary)] m-0 max-w-2xl">
            Same task across a conventional unlabelled chatbot and the three Steer Dialer strategies.
          </p>
        </div>

        <Link
          to="/chat"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-[15px] font-semibold"
          style={{
            backgroundColor: 'var(--btn-primary-bg)',
            color: 'var(--btn-primary-text)',
          }}
        >
          <span>Open interactive chat</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </Link>
      </div>

      {/* Shared Prompt Box + 3 Preset Tasks */}
      <section
        aria-label="Shared comparison prompt"
        className="rounded-2xl border border-[var(--border-default)] bg-surface p-4 sm:p-5 space-y-3 shadow-sm"
      >
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-wide text-[var(--text-secondary)] mr-1">
            Preset tasks:
          </span>
          {COMPARE_PRESETS.map((preset) => {
            const isSelected = activePreset.id === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => handleSelectPreset(preset)}
                className={cn(
                  'px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors',
                  isSelected
                    ? 'bg-[var(--bg-subtle)] border-[var(--border-strong)] text-[var(--text-primary)]'
                    : 'bg-[var(--bg-elevated)] border-[var(--border-default)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                )}
              >
                {preset.label}
              </button>
            );
          })}
        </div>

        <form
          onSubmit={handleSubmitPrompt}
          className="flex flex-col sm:flex-row gap-2.5"
        >
          <label htmlFor="compare-shared-prompt" className="sr-only">
            Shared prompt across all four columns
          </label>
          <input
            id="compare-shared-prompt"
            type="text"
            value={promptInput}
            onChange={(e) => setPromptInput(e.target.value)}
            placeholder="Enter any prompt to compare all 4 columns..."
            className="flex-1 rounded-xl border border-[var(--border-default)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-[15px] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:outline-none focus:ring-2 focus:ring-[var(--focus-ring)]"
          />
          <button
            type="submit"
            className="px-4 py-2.5 rounded-xl border border-[var(--border-default)] bg-[var(--bg-elevated)] text-xs sm:text-[15px] font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] transition-colors whitespace-nowrap"
          >
            Compare prompt
          </button>
        </form>
      </section>

      {/* Mobile / Tablet Tabs (< lg) */}
      <div className="lg:hidden space-y-4">
        <div
          role="tablist"
          aria-label="Comparison column tabs"
          className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1 rounded-xl border border-[var(--border-default)] bg-surface"
        >
          {COLUMNS.map((col) => {
            const active = mobileTab === col.kind;
            return (
              <button
                key={col.kind}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setMobileTab(col.kind)}
                className={cn(
                  'px-3 py-2 rounded-lg text-xs font-semibold transition-colors',
                  active
                    ? 'bg-[var(--bg-subtle)] text-[var(--text-primary)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                )}
              >
                {col.shortLabel}
              </button>
            );
          })}
        </div>

        <CompareColumn kind={mobileTab} preset={activePreset} />
      </div>

      {/* Desktop 4-Column Grid (>= lg) */}
      <div className="hidden lg:grid lg:grid-cols-4 gap-4 items-stretch">
        {COLUMNS.map((col) => (
          <CompareColumn key={col.kind} kind={col.kind} preset={activePreset} />
        ))}
      </div>
    </div>
  );
}
