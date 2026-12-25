import { SCENARIO_1, SCENARIO_2, SCENARIO_3, SCENARIO_4 } from '../data/scenarios';
import type {
  ChallengeIntensity,
  ChatMessageRecord,
  ClaimRecord,
  InteractionMode,
  LanguageCode,
  MemoryItem,
} from '../types/app';

export interface ModeSuggestionResult {
  suggestedMode: InteractionMode;
  reason: string;
  ruleKey: string;
  alreadyActive: boolean;
}

export interface DemoEngineReply {
  message: ChatMessageRecord;
  claims: Record<string, ClaimRecord>;
  matchedScenarioId: string | null;
  openShortlistApproval?: boolean;
}

const makeId = (prefix: string) =>
  `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

function pickUsedMemory(
  memoryEnabled: boolean,
  memoryItems: MemoryItem[],
  scenarioId: string | null
): string[] | undefined {
  if (!memoryEnabled || memoryItems.length === 0) return undefined;
  if (scenarioId === SCENARIO_1.id) {
    const mech = memoryItems.find((m) =>
      m.label.toLowerCase().includes('mechanical')
    );
    if (mech) return [mech.label];
  }
  return [memoryItems[0].label];
}

export function detectModeSuggestion(
  input: string,
  currentMode: InteractionMode
): ModeSuggestionResult | null {
  const trimmed = input.trim();
  if (trimmed.length < 3) return null;

  if (/\b(exam|solve|prove|derive|homework|study|practice|learn|teach|carnot|understand|hint)\b/i.test(trimmed)) {
    return {
      suggestedMode: 'coach',
      reason:
        currentMode === 'coach'
          ? 'Recommended: Coach (active) — best for exam prep and step-by-step learning.'
          : 'Recommended: Coach — this looks like exam prep or learning. Try Coach?',
      ruleKey: 'coach-keyword',
      alreadyActive: currentMode === 'coach',
    };
  }

  if (/\b(choose|decide|should i|should we|which|versus|vs|compare|vendor|shortlist|career|better|pros)\b/i.test(trimmed)) {
    return {
      suggestedMode: 'challenge',
      reason:
        currentMode === 'challenge'
          ? 'Recommended: Challenge (active) — best for weighing big decisions and assumptions.'
          : 'Recommended: Challenge — this is a key decision. Try Challenge?',
      ruleKey: 'challenge-keyword',
      alreadyActive: currentMode === 'challenge',
    };
  }

  if (
    /\b(what|when|where|who|how|steps|gst|define|list|summarize|summary|explain|tell me|give me|quick)\b/i.test(
      trimmed
    ) ||
    trimmed.length >= 12
  ) {
    return {
      suggestedMode: 'answer',
      reason:
        currentMode === 'answer'
          ? 'Recommended: Answer (active) — best for direct answers, steps, or quick facts.'
          : 'Recommended: Answer — best for a direct, concise answer. Try Answer?',
      ruleKey: 'answer-keyword',
      alreadyActive: currentMode === 'answer',
    };
  }

  return null;
}

export function matchScenarioId(prompt: string): string | null {
  const normalized = prompt.toLowerCase();
  if (
    normalized.includes('gst') ||
    normalized.includes('जीएसटी') ||
    normalized.includes('தாக்கல்') ||
    normalized.includes('filing')
  ) {
    return SCENARIO_4.id;
  }
  if (
    normalized.includes('vendor') ||
    normalized.includes('shortlist') ||
    normalized.includes('sla')
  ) {
    return SCENARIO_3.id;
  }
  if (
    normalized.includes('thermo') ||
    normalized.includes('carnot') ||
    normalized.includes('efficiency') ||
    normalized.includes('600 k')
  ) {
    return SCENARIO_2.id;
  }
  if (
    normalized.includes('data science') ||
    normalized.includes('mechanical') ||
    normalized.includes('college course') ||
    (normalized.includes('choose') && normalized.includes('course'))
  ) {
    return SCENARIO_1.id;
  }
  return null;
}

export function buildScenario1AssistantMessage(
  mode: InteractionMode,
  intensity: ChallengeIntensity,
  usedMemory?: string[]
): DemoEngineReply {
  const createdAt = Date.now();

  if (mode === 'answer') {
    return {
      matchedScenarioId: SCENARIO_1.id,
      claims: SCENARIO_1.answer.claims,
      message: {
        id: makeId('msg-ai'),
        role: 'assistant',
        mode: 'answer',
        scenarioId: SCENARIO_1.id,
        segments: SCENARIO_1.answer.segments,
        whyText: SCENARIO_1.answer.whyText,
        usedMemory,
        createdAt,
      },
    };
  }

  if (mode === 'coach') {
    return {
      matchedScenarioId: SCENARIO_1.id,
      claims: {},
      message: {
        id: makeId('msg-ai'),
        role: 'assistant',
        mode: 'coach',
        scenarioId: SCENARIO_1.id,
        segments: [{ text: SCENARIO_1.coach.guidingQuestion }],
        coachData: {
          guidingQuestion: SCENARIO_1.coach.guidingQuestion,
          chips: SCENARIO_1.coach.chips,
          hints: SCENARIO_1.coach.hints,
          revealedHints: 0,
        },
        usedMemory,
        createdAt,
      },
    };
  }

  const challengeVariant = SCENARIO_1.challenge[intensity];
  return {
    matchedScenarioId: SCENARIO_1.id,
    claims: {},
    message: {
      id: makeId('msg-ai'),
      role: 'assistant',
      mode: 'challenge',
      scenarioId: SCENARIO_1.id,
      segments: [{ text: challengeVariant.counterArgument }],
      challengeData: challengeVariant,
      usedMemory,
      createdAt,
    },
  };
}

export function buildScenario3AssistantMessage(
  mode: InteractionMode,
  intensity: ChallengeIntensity,
  usedMemory?: string[]
): DemoEngineReply {
  const createdAt = Date.now();
  const consequentialAction = {
    id: SCENARIO_3.shortlistAction.id,
    label: SCENARIO_3.shortlistAction.label,
  };

  if (mode === 'answer') {
    return {
      matchedScenarioId: SCENARIO_3.id,
      claims: {},
      message: {
        id: makeId('msg-ai'),
        role: 'assistant',
        mode: 'answer',
        scenarioId: SCENARIO_3.id,
        segments: [{ text: SCENARIO_3.answer.text }],
        whyText: SCENARIO_3.answer.whyText,
        consequentialAction,
        usedMemory,
        createdAt,
      },
    };
  }

  if (mode === 'coach') {
    return {
      matchedScenarioId: SCENARIO_3.id,
      claims: {},
      message: {
        id: makeId('msg-ai'),
        role: 'assistant',
        mode: 'coach',
        scenarioId: SCENARIO_3.id,
        segments: [{ text: SCENARIO_3.coach.guidingQuestion }],
        coachData: {
          guidingQuestion: SCENARIO_3.coach.guidingQuestion,
          chips: SCENARIO_3.coach.chips,
          hints: SCENARIO_3.coach.hints,
          revealedHints: 0,
        },
        consequentialAction,
        usedMemory,
        createdAt,
      },
    };
  }

  const challengeVariant = SCENARIO_3.challenge[intensity];
  return {
    matchedScenarioId: SCENARIO_3.id,
    claims: {},
    message: {
      id: makeId('msg-ai'),
      role: 'assistant',
      mode: 'challenge',
      scenarioId: SCENARIO_3.id,
      segments: [{ text: challengeVariant.counterArgument }],
      challengeData: challengeVariant,
      consequentialAction,
      usedMemory,
      createdAt,
    },
  };
}

export function buildScenario2AssistantMessage(
  mode: InteractionMode,
  intensity: ChallengeIntensity,
  usedMemory?: string[]
): DemoEngineReply {
  const createdAt = Date.now();

  if (mode === 'answer') {
    return {
      matchedScenarioId: SCENARIO_2.id,
      claims: SCENARIO_2.answer.claims,
      message: {
        id: makeId('msg-ai'),
        role: 'assistant',
        mode: 'answer',
        scenarioId: SCENARIO_2.id,
        segments: SCENARIO_2.answer.segments,
        whyText: SCENARIO_2.answer.whyText,
        usedMemory,
        createdAt,
      },
    };
  }

  if (mode === 'coach') {
    return {
      matchedScenarioId: SCENARIO_2.id,
      claims: {},
      message: {
        id: makeId('msg-ai'),
        role: 'assistant',
        mode: 'coach',
        scenarioId: SCENARIO_2.id,
        segments: [{ text: SCENARIO_2.coach.guidingQuestion }],
        coachData: {
          guidingQuestion: SCENARIO_2.coach.guidingQuestion,
          chips: SCENARIO_2.coach.chips,
          hints: SCENARIO_2.coach.hints,
          revealedHints: 0,
        },
        usedMemory,
        createdAt,
      },
    };
  }

  const challengeVariant = SCENARIO_2.challenge[intensity];
  return {
    matchedScenarioId: SCENARIO_2.id,
    claims: {},
    message: {
      id: makeId('msg-ai'),
      role: 'assistant',
      mode: 'challenge',
      scenarioId: SCENARIO_2.id,
      segments: [{ text: challengeVariant.counterArgument }],
      challengeData: challengeVariant,
      usedMemory,
      createdAt,
    },
  };
}

export function buildStuckExplanationMessage(scenarioId?: string): DemoEngineReply {
  if (scenarioId === SCENARIO_1.id) {
    return buildScenario1AssistantMessage('answer', 'firm');
  }
  if (scenarioId === SCENARIO_2.id) {
    return buildScenario2AssistantMessage('answer', 'firm');
  }
  if (scenarioId === SCENARIO_3.id) {
    return buildScenario3AssistantMessage('answer', 'firm');
  }

  return {
    matchedScenarioId: null,
    claims: {},
    message: {
      id: makeId('msg-ai'),
      role: 'assistant',
      mode: 'answer',
      segments: [
        {
          text: 'Here is the direct walkthrough: start by breaking your question into the core constraint, one concrete criterion to compare options against, and a small test step you can verify today.',
        },
      ],
      whyText: 'Provided as a full explanation after selecting "I\'m stuck, explain fully" in Coach mode.',
      isFallbackNote: 'Demo mode has limited scripted responses outside the featured scenarios.',
      createdAt: Date.now(),
    },
  };
}

export function buildRedirectMessage(
  mode: InteractionMode,
  scenarioId?: string | null
): ChatMessageRecord {
  const topicText =
    scenarioId === SCENARIO_1.id
      ? 'comparing course paths via a 1-week trial project and syllabus audit'
      : scenarioId === SCENARIO_3.id
        ? 'running a weighted scoring matrix across cost, SLA breach risk, and migration effort'
        : 'reframing the question around a 3-point checklist instead of broad trade-offs';

  return {
    id: makeId('msg-redirect'),
    role: 'assistant',
    mode,
    scenarioId: scenarioId ?? undefined,
    segments: [
      {
        text: `Different approach: instead of the previous angle, try ${topicText}. List your top constraint first, then check which single unknown changes your choice most.`,
      },
    ],
    whyText:
      mode === 'answer'
        ? 'Generated via Redirect ("Try a different approach") to shift strategy without leaving the conversation.'
        : undefined,
    createdAt: Date.now(),
  };
}

export function buildScenario4AssistantMessage(
  language: LanguageCode,
  usedMemory?: string[]
): DemoEngineReply {
  const localized = SCENARIO_4.byLang[language] ?? SCENARIO_4.byLang.en;
  return {
    matchedScenarioId: SCENARIO_4.id,
    claims: localized.claims,
    message: {
      id: makeId('msg-ai'),
      role: 'assistant',
      mode: 'answer',
      scenarioId: SCENARIO_4.id,
      segments: localized.segments,
      simplifiedText: localized.simplifiedText,
      whyText: localized.whyText,
      usedMemory,
      createdAt: Date.now(),
    },
  };
}

export function generateDemoReply(
  prompt: string,
  mode: InteractionMode,
  intensity: ChallengeIntensity,
  explicitScenarioId?: string | null,
  memoryOptions?: { enabled: boolean; items: MemoryItem[] },
  language: LanguageCode = 'en'
): DemoEngineReply {
  const normalized = prompt.toLowerCase();
  const isShortlistEmailCommand =
    normalized.includes('shortlist email') ||
    normalized.includes('send shortlist');

  const scenarioId = explicitScenarioId ?? matchScenarioId(prompt);
  const usedMemory = pickUsedMemory(
    Boolean(memoryOptions?.enabled),
    memoryOptions?.items ?? [],
    scenarioId
  );

  if (scenarioId === SCENARIO_4.id) {
    return buildScenario4AssistantMessage(language, usedMemory);
  }

  if (scenarioId === SCENARIO_1.id) {
    return buildScenario1AssistantMessage(mode, intensity, usedMemory);
  }

  if (scenarioId === SCENARIO_2.id) {
    return buildScenario2AssistantMessage(mode, intensity, usedMemory);
  }

  if (scenarioId === SCENARIO_3.id) {
    const reply = buildScenario3AssistantMessage(mode, intensity, usedMemory);
    return {
      ...reply,
      openShortlistApproval: isShortlistEmailCommand,
    };
  }

  const createdAt = Date.now();
  const shortTopic = prompt.trim().slice(0, 80);
  const fallbackNote =
    'Demo mode uses scripted responses for core scenarios; showing a mode-structured general reply.';

  if (mode === 'answer') {
    return {
      matchedScenarioId: null,
      claims: {},
      message: {
        id: makeId('msg-ai'),
        role: 'assistant',
        mode: 'answer',
        segments: [
          {
            text: `Direct summary for "${shortTopic}": clarify your exact goal first, compare the 2–3 most relevant trade-offs, and test your assumption on one small concrete example before committing.`,
          },
        ],
        whyText: 'Structured as a concise direct answer with a compact rationale in Answer mode.',
        usedMemory,
        isFallbackNote: fallbackNote,
        createdAt,
      },
    };
  }

  if (mode === 'coach') {
    return {
      matchedScenarioId: null,
      claims: {},
      message: {
        id: makeId('msg-ai'),
        role: 'assistant',
        mode: 'coach',
        segments: [
          {
            text: `Before I walk through "${shortTopic}": what part feels clearest to you right now, and where does it get uncertain?`,
          },
        ],
        coachData: {
          guidingQuestion: `Before I walk through "${shortTopic}": what part feels clearest to you right now, and where does it get uncertain?`,
          chips: ['Define my goal', 'Check what I know', 'Try a small example'],
          hints: [
            'Hint 1: Write your current question as one testable sentence.',
            'Hint 2: Identify one variable or constraint that matters most.',
            'Hint 3: Check what a good outcome would look like in concrete terms.',
          ],
          revealedHints: 0,
        },
        usedMemory,
        isFallbackNote: fallbackNote,
        createdAt,
      },
    };
  }

  const intensityTone: Record<ChallengeIntensity, string> = {
    gentle: 'It may help to gently examine whether your current framing leaves out a simpler alternative.',
    firm: 'Your prompt leans on an unstated assumption that this is the right framing before testing alternatives.',
    tough: 'Before acting on this, challenge your premise: you have not yet shown why an opposite approach would fail.',
  };

  return {
    matchedScenarioId: null,
    claims: {},
    message: {
      id: makeId('msg-ai'),
      role: 'assistant',
      mode: 'challenge',
      segments: [{ text: intensityTone[intensity] }],
      challengeData: {
        intensity,
        assumptions: [
          'You assume the question as phrased captures the main constraint.',
          'You assume acting quickly is better than gathering one extra data point.',
        ],
        counterArgument: intensityTone[intensity],
        changeMind:
          'One concrete piece of evidence from your actual notes, syllabus, or constraints would settle which assumption holds.',
        closingQuestion:
          'What is the strongest argument against the direction you are currently leaning toward?',
      },
      usedMemory,
      isFallbackNote: fallbackNote,
      createdAt,
    },
  };
}
