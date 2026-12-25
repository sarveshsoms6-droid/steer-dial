import { Link } from 'react-router-dom';
import { ArrowRight, Compass, SearchCheck, ShieldCheck, SlidersHorizontal } from 'lucide-react';
import { HeroDialPreview } from '../components/HeroDialPreview';

const HOW_IT_WORKS_CARDS = [
  {
    title: 'Choose the role',
    icon: SlidersHorizontal,
    accentVar: 'var(--color-answer)',
    tintVar: 'var(--answer-tint)',
    textVar: 'var(--answer-text)',
    description:
      'Flip one visible dial between Answer, Coach, and Challenge to change how the AI participates—not just its tone—while keeping full context.',
  },
  {
    title: 'Inspect every claim',
    icon: SearchCheck,
    accentVar: 'var(--color-trust)',
    tintVar: 'var(--trust-tint)',
    textVar: 'var(--trust-text)',
    description:
      'Individual statements carry quiet underline, icon, and numbered trust cues so you can inspect reasoning, view sample sources, or flag issues.',
  },
  {
    title: 'Stay in control',
    icon: ShieldCheck,
    accentVar: 'var(--color-coach)',
    tintVar: 'var(--coach-tint)',
    textVar: 'var(--coach-text)',
    description:
      'Stop streaming anytime, redirect or reject replies, opt in to memory on your terms, and approve consequential actions explicitly.',
  },
];

export function LandingPage() {
  return (
    <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 sm:py-12 lg:py-16 space-y-14 sm:space-y-16">
      {/* Hero Section */}
      <section
        aria-labelledby="landing-title"
        className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center"
      >
        <div className="lg:col-span-6 space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[var(--border-default)] bg-surface text-xs font-semibold text-[var(--text-secondary)]">
            <Compass className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--mode-accent)' }} aria-hidden="true" />
            <span>IISc AI Symposium 2027 · Redesign the Human–AI Experience</span>
          </div>

          <div className="space-y-4">
            <h1
              id="landing-title"
              className="font-serif text-3xl sm:text-4xl lg:text-[2.65rem] font-bold leading-tight tracking-tight text-[var(--text-primary)] m-0"
            >
              A User-Directed Framework for Human–AI Collaboration: Steer Dialer
            </h1>

            <p className="text-base sm:text-lg text-[var(--text-secondary)] leading-relaxed m-0 max-w-xl">
              Most AI tools only let you choose what to ask; Steer Dialer puts a single visible control beside every prompt so you choose whether the AI answers directly, coaches your thinking, or challenges your assumptions—with inspectable claims and human authority built in.
            </p>
          </div>

          {/* Three Primary CTAs */}
          <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3 pt-1">
            <Link
              to="/chat"
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-[15px] font-semibold shadow-sm transition-opacity hover:opacity-90"
              style={{
                backgroundColor: 'var(--btn-primary-bg)',
                color: 'var(--btn-primary-text)',
              }}
            >
              <span>Try the demo</span>
              <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </Link>

            <Link
              to="/compare"
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-[15px] font-semibold border border-[var(--border-default)] bg-surface text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition-colors"
            >
              <span>Compare modes</span>
            </Link>

            <Link
              to="/journeys"
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-[15px] font-semibold border border-[var(--border-default)] bg-surface text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition-colors"
            >
              <span>See the journeys</span>
            </Link>
          </div>
        </div>

        <div className="lg:col-span-6">
          <HeroDialPreview />
        </div>
      </section>

      {/* How It Works Row */}
      <section aria-labelledby="how-it-works-heading" className="space-y-6">
        <div className="space-y-1.5">
          <h2
            id="how-it-works-heading"
            className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)] m-0"
          >
            How it works
          </h2>
          <p className="text-[15px] text-[var(--text-secondary)] m-0">
            Three complementary layers shift control from opaque chat replies back to the person making decisions.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {HOW_IT_WORKS_CARDS.map((card) => {
            const Icon = card.icon;
            return (
              <article
                key={card.title}
                className="rounded-xl border border-[var(--border-default)] bg-surface p-5 sm:p-6 flex flex-col gap-3 shadow-sm"
              >
                <div
                  className="w-10 h-10 rounded-lg flex items-center justify-center"
                  style={{
                    backgroundColor: card.tintVar,
                    color: card.textVar,
                  }}
                >
                  <Icon className="w-5 h-5" aria-hidden="true" />
                </div>
                <h3 className="text-lg font-semibold text-[var(--text-primary)] m-0">
                  {card.title}
                </h3>
                <p className="text-[15px] text-[var(--text-secondary)] leading-relaxed m-0">
                  {card.description}
                </p>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
