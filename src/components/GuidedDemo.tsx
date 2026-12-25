import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Compass, X } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';

interface GuidedStepSpec {
  title: string;
  duration: string;
  route: string;
  description: string;
  actionHint: string;
}

const GUIDED_STEPS: GuidedStepSpec[] = [
  {
    title: 'Landing & core concept',
    duration: '15s',
    route: '/',
    description:
      'One always-visible three-position Steer Dialer control lets users choose how the AI participates—Answer, Coach, or Challenge—while keeping context.',
    actionHint: 'Notice the animated hero preview and three CTAs.',
  },
  {
    title: 'Chat in Answer mode + Trust Inspector',
    duration: '60s',
    route: '/chat',
    description:
      'Scenario 1 opens in Answer mode with quiet underlined claims (underline + icon + number). We selected Claim 2 (Assumption) in the Trust Inspector.',
    actionHint:
      'Inspect the claim text, label rationale, confidence level, reasoning steps, and sample source.',
  },
  {
    title: 'Flag a label & see revised reply',
    duration: '45s',
    route: '/chat',
    description:
      'In the Inspector, click "Flag this label", pick a reason (e.g., Wrong label), and submit. The claim updates to "Disputed by you" and the AI posts a revision with Undo.',
    actionHint: 'Try flagging Claim 2 and clicking Undo to compare.',
  },
  {
    title: 'Switch dial to Coach on the same task',
    duration: '60s',
    route: '/chat',
    description:
      'One tap on Coach keeps the conversation context and restructures the reply into a guiding question, choice chips, Hint 1/2/3, and "I\'m stuck, explain fully".',
    actionHint: 'Click Coach on the dial beside the message box.',
  },
  {
    title: 'Switch to Challenge & tune intensity',
    duration: '45s',
    route: '/chat',
    description:
      'Challenge surfaces hidden assumptions, a counter-argument, what would change the AI\'s mind, and a closing check. Drag the intensity slider between Gentle, Firm, and Tough.',
    actionHint: 'Click Challenge and toggle Gentle / Firm / Tough.',
  },
  {
    title: 'Side-by-side mode comparison',
    duration: '30s',
    route: '/compare',
    description:
      'Compare a conventional unlabelled chatbot against Answer, Coach, and Challenge simultaneously across three preset tasks.',
    actionHint: 'Click any preset chip above the four columns.',
  },
  {
    title: 'Voice journey in Tamil + Low-bandwidth',
    duration: '30s',
    route: '/chat',
    description:
      'Inclusive mode switches to Tamil with Low-bandwidth on (text-first, no animations or images) and loads Scenario 4 ("GST filing steps") with Read aloud and Stop.',
    actionHint: 'Try "Play demo voice input" or "வாசித்து காட்டு" (Read aloud).',
  },
  {
    title: 'Approval modal on consequential action',
    duration: '15s',
    route: '/chat',
    description:
      'Scenario 3 ("Vendor decision") stays free of popups on ordinary replies and opens an Approval modal ONLY for "Draft and send shortlist email to team".',
    actionHint: 'Click "Draft and send shortlist email to team" to review Approve / Edit / Cancel.',
  },
];

export function GuidedDemo() {
  const {
    guidedDemoStep,
    setGuidedDemoStep,
    setLanguage,
    setLowBandwidth,
    loadScenario1,
    loadScenario3,
    loadScenario4,
    selectClaim,
    setMode,
  } = useAppStore();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (guidedDemoStep === null) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setGuidedDemoStep(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [guidedDemoStep, setGuidedDemoStep]);

  const applyStepState = (index: number) => {
    const spec = GUIDED_STEPS[index];
    if (!spec) return;

    if (index === 0) {
      setLanguage('en');
      setLowBandwidth(false);
      setMode('answer');
    } else if (index === 1) {
      setLanguage('en');
      setLowBandwidth(false);
      setMode('answer');
      loadScenario1();
      selectClaim('s1-claim-2');
    } else if (index === 2) {
      setLanguage('en');
      setLowBandwidth(false);
      selectClaim('s1-claim-2');
    } else if (index === 3 || index === 4) {
      setLanguage('en');
      setLowBandwidth(false);
      selectClaim(null);
    } else if (index === 5) {
      setLanguage('en');
      setLowBandwidth(false);
      selectClaim(null);
    } else if (index === 6) {
      setLanguage('ta');
      setLowBandwidth(true);
      loadScenario4();
    } else if (index === 7) {
      setLanguage('en');
      setLowBandwidth(false);
      loadScenario3();
    }

    if (location.pathname !== spec.route) {
      navigate(spec.route);
    }
  };

  const goToStep = (nextIndex: number) => {
    if (nextIndex < 0 || nextIndex >= GUIDED_STEPS.length) {
      setGuidedDemoStep(null);
      return;
    }
    setGuidedDemoStep(nextIndex);
    applyStepState(nextIndex);
  };

  if (guidedDemoStep === null) return null;
  const step = GUIDED_STEPS[guidedDemoStep] ?? GUIDED_STEPS[0];

  return (
    <aside
      role="dialog"
      aria-label="Guided 5-minute demo walkthrough"
      className="fixed bottom-4 right-4 left-4 sm:left-auto sm:w-[400px] z-50 rounded-2xl border-2 border-[var(--mode-accent)] bg-surface shadow-xl p-4 space-y-3"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <Compass
            className="w-4 h-4 shrink-0"
            style={{ color: 'var(--mode-accent)' }}
            aria-hidden="true"
          />
          <span className="text-xs font-bold uppercase tracking-wide text-[var(--text-secondary)]">
            Guided demo · Step {guidedDemoStep + 1} of {GUIDED_STEPS.length} ({step.duration})
          </span>
        </div>

        <button
          type="button"
          onClick={() => {
            setLanguage('en');
            setLowBandwidth(false);
            setGuidedDemoStep(null);
          }}
          aria-label="Close guided demo"
          className="inline-flex items-center justify-center w-7 h-7 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>

      <div className="space-y-1.5">
        <h2 className="text-base font-bold text-[var(--text-primary)] m-0">
          {step.title}
        </h2>
        <p className="text-[15px] text-[var(--text-secondary)] m-0 leading-relaxed">
          {step.description}
        </p>
        <p className="text-xs font-semibold text-[var(--mode-text)] m-0">
          Tip: {step.actionHint}
        </p>
      </div>

      <div className="flex items-center justify-between gap-2 pt-2 border-t border-[var(--border-default)]">
        <button
          type="button"
          disabled={guidedDemoStep === 0}
          onClick={() => goToStep(guidedDemoStep - 1)}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[var(--border-default)] bg-[var(--bg-elevated)] text-xs font-semibold text-[var(--text-primary)] disabled:opacity-45 disabled:cursor-not-allowed"
        >
          <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Back</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => applyStepState(guidedDemoStep)}
            className="px-2.5 py-1.5 rounded-lg border border-[var(--border-default)] bg-[var(--bg-elevated)] text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          >
            Sync step
          </button>

          {guidedDemoStep < GUIDED_STEPS.length - 1 ? (
            <button
              type="button"
              onClick={() => goToStep(guidedDemoStep + 1)}
              className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-lg text-xs font-semibold"
              style={{
                backgroundColor: 'var(--btn-primary-bg)',
                color: 'var(--btn-primary-text)',
              }}
            >
              <span>Next</span>
              <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                setLanguage('en');
                setLowBandwidth(false);
                setGuidedDemoStep(null);
              }}
              className="px-3.5 py-1.5 rounded-lg text-xs font-semibold"
              style={{
                backgroundColor: 'var(--btn-primary-bg)',
                color: 'var(--btn-primary-text)',
              }}
            >
              Finish tour
            </button>
          )}
        </div>
      </div>
    </aside>
  );
}
