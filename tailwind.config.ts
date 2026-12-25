import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: ['selector', '[data-theme="dark"]'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Inter"', 'system-ui', '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'sans-serif'],
        serif: ['"Cambria"', 'Georgia', '"Times New Roman"', 'serif'],
      },
      colors: {
        ink: 'var(--color-ink)',
        answer: 'var(--color-answer)',
        coach: 'var(--color-coach)',
        challenge: 'var(--color-challenge)',
        trust: 'var(--color-trust)',
        alert: 'var(--color-alert)',
        grey: 'var(--color-grey)',
        light: 'var(--color-light)',
        border: 'var(--color-border)',
        surface: 'var(--bg-surface)',
        elevated: 'var(--bg-elevated)',
        canvas: 'var(--bg-canvas)',
        mode: {
          accent: 'var(--mode-accent)',
          text: 'var(--mode-text)',
          tint: 'var(--mode-tint)',
          border: 'var(--mode-border)',
        },
      },
      fontSize: {
        caption: ['0.75rem', { lineHeight: '1.4' }], // 12px minimum caption
        body: ['0.9375rem', { lineHeight: '1.6' }], // 15px minimum body
      },
      transitionDuration: {
        fast: '150ms',
        normal: '200ms',
      },
    },
  },
  plugins: [],
};

export default config;
