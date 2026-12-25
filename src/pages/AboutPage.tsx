import { AlertCircle, BookOpen, Compass, ShieldCheck } from 'lucide-react';

export function AboutPage() {
  return (
    <div className="max-w-4xl mx-auto w-full px-4 sm:px-6 py-8 sm:py-12 space-y-6">
      <div className="space-y-2">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)] m-0">
          About Steer Dialer
        </h1>
        <p className="text-[15px] text-[var(--text-secondary)] m-0">
          Design rationale, language coverage disclosure, references, and AI tools disclosure for the IISc AI Symposium 2027 prototype.
        </p>
      </div>

      {/* Design Rationale */}
      <section className="rounded-2xl border border-[var(--border-default)] bg-surface p-5 sm:p-6 space-y-3 shadow-sm">
        <div className="flex items-center gap-2">
          <Compass
            className="w-5 h-5 shrink-0"
            style={{ color: 'var(--answer-text)' }}
            aria-hidden="true"
          />
          <h2 className="text-lg font-semibold text-[var(--text-primary)] m-0">
            Design rationale
          </h2>
        </div>
        <p className="text-[15px] text-[var(--text-primary)] m-0 leading-relaxed">
          Most conversational AI tools assume one default posture—delivering fluent, confident answers regardless of whether the user needs a quick fact, step-by-step learning, or critical pushback.
        </p>
        <p className="text-[15px] text-[var(--text-secondary)] m-0 leading-relaxed">
          This prototype does not claim to invent coaching or critique. Its contribution is combining one visible, user-owned three-position strategy control (<strong>Answer</strong>, <strong>Coach</strong>, <strong>Challenge</strong>) with claim-level trust cues and explicit human-authority checkpoints in a single continuous conversation.
        </p>
      </section>

      {/* Honest Language Coverage Notice */}
      <section
        aria-labelledby="language-scope-heading"
        className="rounded-2xl border-2 bg-surface p-5 sm:p-6 space-y-2.5 shadow-sm"
        style={{ borderColor: 'var(--challenge-border)' }}
      >
        <div className="flex items-center gap-2">
          <AlertCircle
            className="w-5 h-5 shrink-0"
            style={{ color: 'var(--challenge-text)' }}
            aria-hidden="true"
          />
          <h2
            id="language-scope-heading"
            className="text-lg font-semibold text-[var(--text-primary)] m-0"
          >
            Language quality &amp; demo scope notice
          </h2>
        </div>
        <p className="text-[15px] text-[var(--text-primary)] m-0 leading-relaxed">
          <strong>Important disclosure:</strong> Hindi and Tamil UI translations and voice scripts in this prototype are limited strictly to the demo scenarios and have not been professionally reviewed. Full Indic-language coverage is not claimed.
        </p>
      </section>

      {/* References */}
      <section className="rounded-2xl border border-[var(--border-default)] bg-surface p-5 sm:p-6 space-y-3 shadow-sm">
        <div className="flex items-center gap-2">
          <BookOpen
            className="w-5 h-5 shrink-0"
            style={{ color: 'var(--trust-text)' }}
            aria-hidden="true"
          />
          <h2 className="text-lg font-semibold text-[var(--text-primary)] m-0">
            References
          </h2>
        </div>
        <ul className="list-disc pl-5 m-0 space-y-2 text-[15px] text-[var(--text-primary)] leading-relaxed">
          <li>
            Parasuraman, R., &amp; Manzey, D. H. (2010). Complacency and bias in human use of automation: An attentional integration. <em>Human Factors</em>.
          </li>
          <li>
            Risko, E. F., &amp; Gilbert, S. J. (2016). Cognitive offloading. <em>Trends in Cognitive Sciences</em>.
          </li>
          <li>
            Bastani, H., et al. (2025). Generative AI without guardrails can harm learning. <em>Proceedings of the National Academy of Sciences (PNAS)</em>.
          </li>
        </ul>
        <p className="text-xs text-[var(--text-secondary)] m-0">
          Note: Verify exact bibliographic metadata (volume, issue, pages, DOI) before final competition submission.
        </p>
      </section>

      {/* AI Tools Used Disclosure */}
      <section className="rounded-2xl border border-[var(--border-default)] bg-surface p-5 sm:p-6 space-y-2.5 shadow-sm">
        <div className="flex items-center gap-2">
          <ShieldCheck
            className="w-5 h-5 shrink-0"
            style={{ color: 'var(--coach-text)' }}
            aria-hidden="true"
          />
          <h2 className="text-lg font-semibold text-[var(--text-primary)] m-0">
            AI tools used disclosure
          </h2>
        </div>
        <p className="text-[15px] text-[var(--text-secondary)] m-0 leading-relaxed">
          [Author placeholder: list AI coding/design assistants used during prototyping, human review checks performed, and confirmation that all demo outputs are static scripted prototypes.]
        </p>
      </section>
    </div>
  );
}
