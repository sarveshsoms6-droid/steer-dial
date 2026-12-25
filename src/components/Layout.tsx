import { useState, type ReactNode } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Compass, Menu, Moon, RotateCcw, Sun, WifiOff, X } from 'lucide-react';
import { useTranslation } from '../i18n/useTranslation';
import { useAppStore } from '../store/useAppStore';
import { cn } from '../utils/cn';
import type { InteractionMode } from '../types/app';
import { GuidedDemo } from './GuidedDemo';
import { SteerLogo } from './SteerLogo';

interface LayoutProps {
  children: ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const {
    theme,
    toggleTheme,
    mode,
    memoryEnabled,
    lowBandwidth,
    resetDemo,
    startGuidedDemo,
  } = useAppStore();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLaunchGuidedDemo = () => {
    resetDemo();
    startGuidedDemo();
    navigate('/');
    setMobileMenuOpen(false);
  };

  const navItems = [
    { to: '/', label: t.nav.home },
    { to: '/chat', label: t.nav.chat },
    { to: '/compare', label: t.nav.compare },
    { to: '/journeys', label: t.nav.journeys },
    { to: '/settings', label: t.nav.settings },
    { to: '/about', label: t.nav.about },
  ];

  const modeLabels: Record<InteractionMode, string> = {
    answer: t.modes.answer,
    coach: t.modes.coach,
    challenge: t.modes.challenge,
  };

  return (
    <div className="min-h-screen flex flex-col bg-canvas text-[var(--text-primary)]">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <header className="sticky top-0 z-40 bg-surface border-b border-[var(--border-default)] mode-top-glow">
        <div className="max-w-[1420px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-2 sm:gap-3">
          {/* Left: Product working name + ship's wheel logo */}
          <div className="flex items-center gap-3 xl:gap-4 min-w-0">
            <Link
              to="/"
              className="inline-flex items-center gap-2 font-semibold text-base sm:text-lg tracking-tight text-[var(--text-primary)] hover:opacity-85 transition-opacity whitespace-nowrap shrink-0"
            >
              <SteerLogo className="w-7 h-7 shrink-0" />
              <span>{t.appTitle}</span>
            </Link>

            <nav aria-label="Primary navigation" className="hidden xl:flex items-center gap-0.5">
              {navItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  className={({ isActive }) =>
                    cn(
                      'px-2 py-1.5 rounded-md text-[15px] font-medium transition-colors duration-fast whitespace-nowrap',
                      isActive
                        ? 'bg-[var(--bg-subtle)] text-[var(--text-primary)] font-semibold'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]'
                    )
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>
          </div>

          {/* Right: Mode status, memory chip, theme toggle, reset demo */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <span
              className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border whitespace-nowrap"
              style={{
                backgroundColor: 'var(--mode-tint)',
                color: 'var(--mode-text)',
                borderColor: 'var(--mode-border)',
              }}
              aria-label={`Active interaction mode: ${modeLabels[mode]}`}
            >
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: 'var(--mode-accent)' }}
                aria-hidden="true"
              />
              {t.header.modePrefix}: {modeLabels[mode]}
            </span>

            <Link
              to="/settings"
              className="hidden md:inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border border-[var(--border-default)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors whitespace-nowrap"
              aria-label={`Contextual memory is ${memoryEnabled ? 'on' : 'off'}`}
            >
              {memoryEnabled ? t.header.memoryOn : t.header.memoryOff}
            </Link>

            <button
              type="button"
              onClick={toggleTheme}
              className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition-colors shrink-0"
              aria-label={theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme'}
              title={theme === 'light' ? 'Dark theme' : 'Light theme'}
            >
              {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={handleLaunchGuidedDemo}
              className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[var(--border-default)] bg-[var(--bg-elevated)] text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] transition-colors whitespace-nowrap shrink-0"
            >
              <Compass className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Guided demo</span>
            </button>

            <button
              type="button"
              onClick={resetDemo}
              className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[var(--border-default)] bg-[var(--bg-surface)] text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition-colors whitespace-nowrap shrink-0"
              aria-label="Reset demo state"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.header.resetDemo}</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="xl:hidden inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition-colors shrink-0"
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-nav-drawer"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Clean non-overlapping Low-bandwidth status strip when active */}
        {lowBandwidth && (
          <div className="border-t border-[var(--border-default)] bg-[var(--bg-elevated)] px-4 sm:px-6 lg:px-8 py-1.5">
            <div className="max-w-7xl mx-auto flex items-center justify-between gap-2 text-xs">
              <Link
                to="/settings"
                className="inline-flex items-center gap-1.5 font-semibold text-[var(--text-primary)] hover:underline"
                aria-label="Low-bandwidth mode active"
              >
                <WifiOff className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{t.header.lowBandwidthOn}</span>
              </Link>
              <span className="text-[var(--text-secondary)] hidden sm:inline">
                Text-first · Animations &amp; images off
              </span>
            </div>
          </div>
        )}

        {/* Mobile / Tablet / Compact Desktop Navigation Drawer */}
        {mobileMenuOpen && (
          <div
            id="mobile-nav-drawer"
            className="xl:hidden border-t border-[var(--border-default)] bg-surface px-4 py-3 space-y-2"
          >
            <nav aria-label="Mobile navigation" className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
              {navItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    cn(
                      'px-3 py-2 rounded-md text-[15px] font-medium transition-colors',
                      isActive
                        ? 'bg-[var(--bg-subtle)] text-[var(--text-primary)] font-semibold'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]'
                    )
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>

            <div className="pt-2 border-t border-[var(--border-default)] flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border"
                  style={{
                    backgroundColor: 'var(--mode-tint)',
                    color: 'var(--mode-text)',
                    borderColor: 'var(--mode-border)',
                  }}
                >
                  <span
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: 'var(--mode-accent)' }}
                    aria-hidden="true"
                  />
                  {t.header.modePrefix}: {modeLabels[mode]}
                </span>
                <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border border-[var(--border-default)] bg-[var(--bg-elevated)] text-[var(--text-secondary)]">
                  {memoryEnabled ? t.header.memoryOn : t.header.memoryOff}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleLaunchGuidedDemo}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--border-default)] bg-[var(--bg-elevated)] text-xs font-semibold text-[var(--text-primary)]"
                >
                  <Compass className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Guided demo</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    resetDemo();
                    setMobileMenuOpen(false);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--border-default)] bg-[var(--bg-surface)] text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t.header.resetDemo}</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </header>

      <main id="main-content" className="flex-1 flex flex-col">
        {children}
      </main>

      <footer className="border-t border-[var(--border-default)] bg-surface py-5 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[var(--text-secondary)]">
          <p className="m-0">
            Steer Dialer — Prototype for &ldquo;Redesign the Human–AI Experience&rdquo; (IISc AI Symposium 2027). Runs locally offline in demo mode.
          </p>
          <div className="flex items-center gap-4 shrink-0">
            <Link to="/about" className="hover:text-[var(--text-primary)] underline underline-offset-4">
              Rationale &amp; references
            </Link>
            <Link to="/settings" className="hover:text-[var(--text-primary)] underline underline-offset-4">
              {t.nav.settings}
            </Link>
          </div>
        </div>
      </footer>

      <GuidedDemo />
    </div>
  );
}
