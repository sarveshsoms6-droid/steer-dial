import type { InteractionMode } from '../types/app';

export interface HeroModeMeta {
  id: InteractionMode;
  label: string;
  priority: string;
  badgeText: string;
}

export const HERO_SAMPLE_QUESTION = 'Data Science or Mechanical: which should I choose?';

export const HERO_MODES: HeroModeMeta[] = [
  {
    id: 'answer',
    label: 'Answer',
    priority: 'Deliver a direct, concise recommendation',
    badgeText: 'ANSWER',
  },
  {
    id: 'coach',
    label: 'Coach',
    priority: 'Guide your own decision step by step',
    badgeText: 'COACH',
  },
  {
    id: 'challenge',
    label: 'Challenge',
    priority: 'Surface assumptions and test your reasoning',
    badgeText: 'CHALLENGE',
  },
];
