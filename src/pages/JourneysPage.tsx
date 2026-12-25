import { useState } from 'react';
import { Users } from 'lucide-react';
import { JourneyStepper } from '../components/JourneyStepper';
import { PERSONA_JOURNEYS, type PersonaJourney } from '../data/journeysData';
import { cn } from '../utils/cn';

export function JourneysPage() {
  const [activeId, setActiveId] = useState<PersonaJourney['id']>('priya');
  const activeJourney =
    PERSONA_JOURNEYS.find((j) => j.id === activeId) ?? PERSONA_JOURNEYS[0];

  return (
    <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-6">
      <div className="space-y-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[var(--border-default)] bg-surface text-xs font-semibold text-[var(--text-secondary)]">
          <Users className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>Illustrative personas</span>
        </div>

        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)] m-0">
          Persona Journeys
        </h1>
        <p className="text-[15px] text-[var(--text-secondary)] m-0 max-w-2xl">
          Follow three illustrative personas step by step—Start, Set the mode, Interact, Check, and Finish—to see how the same framework adapts across distinct needs.
        </p>
      </div>

      {/* Three Persona Tabs */}
      <div
        role="tablist"
        aria-label="Illustrative personas"
        className="flex flex-wrap gap-2"
      >
        {PERSONA_JOURNEYS.map((persona) => {
          const active = persona.id === activeId;
          return (
            <button
              key={persona.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveId(persona.id)}
              className={cn(
                'px-4 py-2.5 rounded-xl border text-xs sm:text-[15px] font-semibold transition-colors',
                active
                  ? 'bg-[var(--bg-subtle)] border-[var(--border-strong)] text-[var(--text-primary)] shadow-sm'
                  : 'bg-surface border-[var(--border-default)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]'
              )}
            >
              {persona.tabLabel}
            </button>
          );
        })}
      </div>

      {/* Key resets stepper cleanly to Stage 1 when switching personas */}
      <JourneyStepper key={activeJourney.id} journey={activeJourney} />
    </div>
  );
}
