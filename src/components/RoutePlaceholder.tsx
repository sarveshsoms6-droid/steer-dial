import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

interface RoutePlaceholderProps {
  title: string;
  phaseLabel: string;
  description: string;
}

export function RoutePlaceholder({ title, phaseLabel, description }: RoutePlaceholderProps) {
  return (
    <section className="max-w-4xl mx-auto w-full px-4 sm:px-6 py-12 sm:py-16">
      <div className="rounded-xl border border-[var(--border-default)] bg-surface p-6 sm:p-8 shadow-sm">
        <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-[var(--bg-elevated)] border border-[var(--border-default)] text-[var(--text-secondary)]">
          {phaseLabel}
        </span>
        <h1 className="mt-4 text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)]">
          {title}
        </h1>
        <p className="mt-3 text-[15px] text-[var(--text-secondary)] max-w-2xl">
          {description}
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[var(--border-default)] bg-[var(--bg-elevated)] text-[15px] font-medium text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to landing page</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
