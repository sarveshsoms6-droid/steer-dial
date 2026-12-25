import {
  AlertTriangle,
  Check,
  Flag,
  HelpCircle,
  Lightbulb,
} from 'lucide-react';
import type { LabelDensity, TrustLabelKind } from '../types/app';

export interface TrustLabelMeta {
  kind: TrustLabelKind;
  labelText: string;
  shortNote: string;
  underlineStyle: 'solid' | 'dashed' | 'dotted' | 'wavy';
  underlineColorVar: string;
  textColorVar: string;
  tintVar: string;
  icon: typeof Check;
}

export const TRUST_LABEL_META: Record<TrustLabelKind, TrustLabelMeta> = {
  SOURCED_FACT: {
    kind: 'SOURCED_FACT',
    labelText: 'Sourced fact',
    shortNote: 'Linked to a sample reference source',
    underlineStyle: 'solid',
    underlineColorVar: 'var(--color-answer)',
    textColorVar: 'var(--answer-text)',
    tintVar: 'var(--answer-tint)',
    icon: Check,
  },
  SUGGESTION: {
    kind: 'SUGGESTION',
    labelText: 'Suggestion',
    shortNote: 'Actionable recommendation for next steps',
    underlineStyle: 'dashed',
    underlineColorVar: 'var(--color-coach)',
    textColorVar: 'var(--coach-text)',
    tintVar: 'var(--coach-tint)',
    icon: Lightbulb,
  },
  ASSUMPTION: {
    kind: 'ASSUMPTION',
    labelText: 'Assumption',
    shortNote: 'Unverified premise worth checking',
    underlineStyle: 'dotted',
    underlineColorVar: 'var(--color-challenge)',
    textColorVar: 'var(--challenge-text)',
    tintVar: 'var(--challenge-tint)',
    icon: HelpCircle,
  },
  UNCERTAIN: {
    kind: 'UNCERTAIN',
    labelText: 'Uncertain',
    shortNote: 'Sources conflict or vary widely',
    underlineStyle: 'wavy',
    underlineColorVar: 'var(--color-alert)',
    textColorVar: 'var(--alert-text)',
    tintVar: 'var(--alert-tint)',
    icon: AlertTriangle,
  },
  DISPUTED: {
    kind: 'DISPUTED',
    labelText: 'Disputed by you',
    shortNote: 'Flagged for revision and verification',
    underlineStyle: 'wavy',
    underlineColorVar: 'var(--color-trust)',
    textColorVar: 'var(--trust-text)',
    tintVar: 'var(--trust-tint)',
    icon: Flag,
  },
};

export function isClaimVisibleForDensity(
  label: TrustLabelKind,
  density: LabelDensity
): boolean {
  if (density === 'off') return false;
  if (density === 'key') {
    return label === 'ASSUMPTION' || label === 'UNCERTAIN' || label === 'DISPUTED';
  }
  return true;
}
