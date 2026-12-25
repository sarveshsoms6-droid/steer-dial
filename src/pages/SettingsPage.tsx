import { Link } from 'react-router-dom';
import { ArrowLeft, Globe, Info, Lock, ShieldCheck, Sparkles, WifiOff } from 'lucide-react';
import { MemoryPanel } from '../components/MemoryPanel';
import { LANGUAGE_LABELS, useTranslation } from '../i18n/useTranslation';
import { useAppStore } from '../store/useAppStore';
import type { LabelDensity, LanguageCode } from '../types/app';
import { cn } from '../utils/cn';

const DENSITY_OPTIONS: Array<{
  value: LabelDensity;
  label: string;
  description: string;
}> = [
  {
    value: 'all',
    label: 'All',
    description:
      'Show all claim signals inline (Sourced facts, Suggestions, Assumptions, Uncertain, and Disputed).',
  },
  {
    value: 'key',
    label: 'Key',
    description:
      'Show only higher-uncertainty signals (Assumptions, Uncertain, and Disputed) for quieter reading.',
  },
  {
    value: 'off',
    label: 'Off',
    description: 'Hide inline claim underlines and superscript numbers across messages.',
  },
];

const LANGUAGE_CODES: LanguageCode[] = ['en', 'hi', 'ta'];

export function SettingsPage() {
  const {
    labelDensity,
    setLabelDensity,
    suggestionsEnabled,
    setSuggestionsEnabled,
    allowDraftMessages,
    setAllowDraftMessages,
    language,
    setLanguage,
    simplified,
    setSimplified,
    lowBandwidth,
    setLowBandwidth,
  } = useAppStore();

  const { t } = useTranslation();

  return (
    <div className="max-w-4xl mx-auto w-full px-4 sm:px-6 py-8 sm:py-12 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)] m-0">
            {t.settings.title}
          </h1>
          <p className="text-[15px] text-[var(--text-secondary)] mt-1 mb-0">
            {t.settings.subtitle}
          </p>
        </div>

        <Link
          to="/chat"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[var(--border-default)] bg-surface text-[15px] font-medium text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to chat</span>
        </Link>
      </div>

      {/* Inclusive Layer: Language, Simplified Explanations & Low-Bandwidth */}
      <section
        aria-labelledby="inclusive-settings-heading"
        className="rounded-2xl border border-[var(--border-default)] bg-surface p-5 sm:p-6 space-y-4 shadow-sm"
      >
        <div className="flex items-center gap-2">
          <Globe
            className="w-5 h-5 shrink-0"
            style={{ color: 'var(--answer-text)' }}
            aria-hidden="true"
          />
          <h2
            id="inclusive-settings-heading"
            className="text-lg font-semibold text-[var(--text-primary)] m-0"
          >
            {t.settings.languageHeading}
          </h2>
        </div>

        <p className="text-[15px] text-[var(--text-secondary)] m-0">
          {t.settings.languageHelp}{' '}
          <Link to="/about" className="underline underline-offset-4">
            See language scope note
          </Link>
          .
        </p>

        <div
          role="radiogroup"
          aria-label="Interface language"
          className="grid grid-cols-1 sm:grid-cols-3 gap-3"
        >
          {LANGUAGE_CODES.map((code) => {
            const active = language === code;
            return (
              <button
                key={code}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => setLanguage(code)}
                className={cn(
                  'text-left p-3.5 rounded-xl border transition-colors text-[15px] font-semibold',
                  active
                    ? 'bg-[var(--answer-tint)] border-[var(--color-answer)] text-[var(--text-primary)]'
                    : 'bg-[var(--bg-elevated)] border-[var(--border-default)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                )}
              >
                {LANGUAGE_LABELS[code]}
              </button>
            );
          })}
        </div>

        <div className="space-y-3 pt-2">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border-default)] bg-[var(--bg-elevated)] px-4 py-3">
            <div className="flex items-start gap-2.5">
              <Sparkles
                className="w-4 h-4 shrink-0 mt-1"
                style={{ color: 'var(--coach-text)' }}
                aria-hidden="true"
              />
              <div>
                <div className="text-[15px] font-semibold text-[var(--text-primary)]">
                  {t.settings.simplifiedTitle}
                </div>
                <p className="text-xs text-[var(--text-secondary)] m-0">
                  {t.settings.simplifiedHelp}
                </p>
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={simplified}
              onClick={() => setSimplified(!simplified)}
              className="px-3.5 py-1.5 rounded-lg border text-xs font-semibold transition-colors"
              style={
                simplified
                  ? {
                      backgroundColor: 'var(--coach-tint)',
                      borderColor: 'var(--coach-border)',
                      color: 'var(--coach-text)',
                    }
                  : {
                      backgroundColor: 'var(--bg-surface)',
                      borderColor: 'var(--border-default)',
                      color: 'var(--text-secondary)',
                    }
              }
            >
              {simplified ? 'On' : 'Off'}
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border-default)] bg-[var(--bg-elevated)] px-4 py-3">
            <div className="flex items-start gap-2.5">
              <WifiOff
                className="w-4 h-4 shrink-0 mt-1 text-[var(--text-primary)]"
                aria-hidden="true"
              />
              <div>
                <div className="text-[15px] font-semibold text-[var(--text-primary)]">
                  {t.settings.lowBandwidthTitle}
                </div>
                <p className="text-xs text-[var(--text-secondary)] m-0">
                  {t.settings.lowBandwidthHelp}
                </p>
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={lowBandwidth}
              onClick={() => setLowBandwidth(!lowBandwidth)}
              className="px-3.5 py-1.5 rounded-lg border text-xs font-semibold transition-colors"
              style={
                lowBandwidth
                  ? {
                      backgroundColor: 'var(--bg-subtle)',
                      borderColor: 'var(--border-strong)',
                      color: 'var(--text-primary)',
                    }
                  : {
                      backgroundColor: 'var(--bg-surface)',
                      borderColor: 'var(--border-default)',
                      color: 'var(--text-secondary)',
                    }
              }
            >
              {lowBandwidth ? 'On' : 'Off'}
            </button>
          </div>
        </div>
      </section>

      {/* Trust Label Density Setting */}
      <section
        aria-labelledby="label-density-heading"
        className="rounded-2xl border border-[var(--border-default)] bg-surface p-5 sm:p-6 space-y-4 shadow-sm"
      >
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h2
              id="label-density-heading"
              className="text-lg font-semibold text-[var(--text-primary)] m-0"
            >
              Trust label density
            </h2>
            <p className="text-[15px] text-[var(--text-secondary)] mt-1 mb-0">
              Choose how many claim-level underlines and superscript numbers appear in AI replies.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs text-[var(--text-secondary)]">
            <Info className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>{t.chat.trustDisclaimer}</span>
          </span>
        </div>

        <div
          role="radiogroup"
          aria-label="Trust label density"
          className="grid grid-cols-1 sm:grid-cols-3 gap-3"
        >
          {DENSITY_OPTIONS.map((option) => {
            const active = labelDensity === option.value;
            return (
              <button
                key={option.value}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => setLabelDensity(option.value)}
                className={cn(
                  'text-left p-3.5 rounded-xl border transition-colors',
                  active
                    ? 'bg-[var(--trust-tint)] border-[var(--color-trust)]'
                    : 'bg-[var(--bg-elevated)] border-[var(--border-default)] hover:bg-[var(--bg-subtle)]'
                )}
              >
                <div className="text-[15px] font-bold text-[var(--text-primary)]">
                  Labels: {option.label}
                </div>
                <p className="text-xs text-[var(--text-secondary)] mt-1 mb-0 leading-relaxed">
                  {option.description}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Human Authority Permissions & Suggestions */}
      <section
        aria-labelledby="permissions-heading"
        className="rounded-2xl border border-[var(--border-default)] bg-surface p-5 sm:p-6 space-y-4 shadow-sm"
      >
        <div className="flex items-center gap-2">
          <ShieldCheck
            className="w-5 h-5 shrink-0"
            style={{ color: 'var(--coach-text)' }}
            aria-hidden="true"
          />
          <h2
            id="permissions-heading"
            className="text-lg font-semibold text-[var(--text-primary)] m-0"
          >
            Permissions &amp; Suggestions
          </h2>
        </div>

        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border-default)] bg-[var(--bg-elevated)] px-4 py-3">
            <div>
              <div className="text-[15px] font-semibold text-[var(--text-primary)]">
                AI may draft messages
              </div>
              <p className="text-xs text-[var(--text-secondary)] m-0">
                Allows preparing editable message drafts inside approval checkpoints.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={allowDraftMessages}
              onClick={() => setAllowDraftMessages(!allowDraftMessages)}
              className="px-3.5 py-1.5 rounded-lg border text-xs font-semibold transition-colors"
              style={
                allowDraftMessages
                  ? {
                      backgroundColor: 'var(--coach-tint)',
                      borderColor: 'var(--coach-border)',
                      color: 'var(--coach-text)',
                    }
                  : {
                      backgroundColor: 'var(--bg-surface)',
                      borderColor: 'var(--border-default)',
                      color: 'var(--text-secondary)',
                    }
              }
            >
              {allowDraftMessages ? 'Allowed' : 'Off'}
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border-default)] bg-[var(--bg-elevated)] px-4 py-3">
            <div>
              <div className="text-[15px] font-semibold text-[var(--text-primary)]">
                AI may send messages only after my approval
              </div>
              <p className="text-xs text-[var(--text-secondary)] m-0">
                Enforced human-authority gate: sending consequential actions always opens an approval modal.
              </p>
            </div>
            <span
              aria-disabled="true"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--border-strong)] bg-surface text-xs font-semibold text-[var(--text-primary)]"
            >
              <Lock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Locked on</span>
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border-default)] bg-[var(--bg-elevated)] px-4 py-3">
            <div>
              <div className="text-[15px] font-semibold text-[var(--text-primary)]">
                Mode suggestions
              </div>
              <p className="text-xs text-[var(--text-secondary)] m-0">
                Show dismissible hints when a prompt looks like exam prep or a key decision (never auto-switches).
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={suggestionsEnabled}
              onClick={() => setSuggestionsEnabled(!suggestionsEnabled)}
              className="px-3.5 py-1.5 rounded-lg border text-xs font-semibold transition-colors"
              style={
                suggestionsEnabled
                  ? {
                      backgroundColor: 'var(--answer-tint)',
                      borderColor: 'var(--answer-border)',
                      color: 'var(--answer-text)',
                    }
                  : {
                      backgroundColor: 'var(--bg-surface)',
                      borderColor: 'var(--border-default)',
                      color: 'var(--text-secondary)',
                    }
              }
            >
              {suggestionsEnabled ? 'On' : 'Off'}
            </button>
          </div>
        </div>
      </section>

      {/* Opt-in Contextual Memory Panel */}
      <MemoryPanel />
    </div>
  );
}
