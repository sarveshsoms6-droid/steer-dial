import { useAppStore } from '../store/useAppStore';
import type { LanguageCode } from '../types/app';
import en from './en.json';
import hi from './hi.json';
import ta from './ta.json';

export type TranslationDict = typeof en;

const DICTS: Record<LanguageCode, TranslationDict> = {
  en,
  hi,
  ta,
};

export const LANGUAGE_LOCALE: Record<LanguageCode, string> = {
  en: 'en-IN',
  hi: 'hi-IN',
  ta: 'ta-IN',
};

export const LANGUAGE_LABELS: Record<LanguageCode, string> = {
  en: 'English',
  hi: 'हिन्दी (Hindi)',
  ta: 'தமிழ் (Tamil)',
};

export function useTranslation() {
  const language = useAppStore((state) => state.language);
  const dict = DICTS[language] ?? DICTS.en;
  return {
    language,
    locale: LANGUAGE_LOCALE[language] ?? 'en-IN',
    t: dict,
  };
}
