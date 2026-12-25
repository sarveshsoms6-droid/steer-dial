import { SCENARIO_1, SCENARIO_2, SCENARIO_3 } from './scenarios';

export interface ComparePreset {
  id: string;
  label: string;
  prompt: string;
  conventionalText: string;
  answer: {
    text: string;
    why: string;
    claimsSummary: string[];
  };
  coach: {
    guidingQuestion: string;
    chips: string[];
    hints: string[];
    fullExplanation: string;
  };
  challenge: {
    assumptions: string[];
    counterArgument: string;
    changeMind: string;
    closingQuestion: string;
  };
}

export const COMPARE_PRESETS: ComparePreset[] = [
  {
    id: SCENARIO_1.id,
    label: 'College course choice',
    prompt: SCENARIO_1.prompt,
    conventionalText:
      'Data Science and Mechanical Engineering are both great degrees. Data Science is very popular right now with strong tech salaries and coding opportunities, while Mechanical Engineering offers versatile roles in automotive, robotics, and manufacturing. You should think about whether you prefer coding or machines, research university rankings, and pick whichever matches your interests and career goals best.',
    answer: {
      text: 'If you enjoy programming and maths, Data Science often has stronger entry-level placement outcomes [1 · Sourced fact]; Mechanical stays strong in core design, though long-term growth [2 · Assumption] and city salary levels [4 · Uncertain] vary. Talk to alumni about the curriculum [3 · Suggestion].',
      why: SCENARIO_1.answer.whyText,
      claimsSummary: [
        '1. Entry-level placement outcomes (Sourced fact — College placement report sample)',
        '2. 5-year field growth (Assumption)',
        '3. Talk to alumni (Suggestion)',
        '4. City starting salary variance (Uncertain — sources conflict)',
      ],
    },
    coach: {
      guidingQuestion: SCENARIO_1.coach.guidingQuestion,
      chips: SCENARIO_1.coach.chips,
      hints: SCENARIO_1.coach.hints,
      fullExplanation:
        'Data Science leans toward maths/coding roles with strong early hiring volume, while Mechanical fits physical design and manufacturing.',
    },
    challenge: SCENARIO_1.challenge.firm,
  },
  {
    id: SCENARIO_2.id,
    label: 'Thermodynamics problem',
    prompt: SCENARIO_2.prompt,
    conventionalText:
      'To find the Carnot efficiency, use the formula η = 1 - Tc / Th. Here Th = 600 K and Tc = 300 K. So η = 1 - 300 / 600 = 1 - 0.5 = 0.5, which is 50%. The Carnot cycle was proposed by Sadi Carnot and represents the maximum theoretical efficiency of any heat engine operating between two thermal reservoirs.',
    answer: {
      text: 'Maximum Carnot efficiency is η = 1 − (300 K / 600 K) = 50% [1 · Sourced fact]. Real engines operate below this bound due to friction and heat losses [2 · Assumption].',
      why: SCENARIO_2.answer.whyText,
      claimsSummary: [
        '1. Reservoir temperatures & Kelvin formula (Sourced fact)',
        '2. Ideal reversible ceiling vs real-world losses (Assumption)',
      ],
    },
    coach: {
      guidingQuestion: SCENARIO_2.coach.guidingQuestion,
      chips: SCENARIO_2.coach.chips,
      hints: SCENARIO_2.coach.hints,
      fullExplanation:
        'η_max = 1 − T_C / T_H = 1 − 300 / 600 = 0.50 (50%), valid on the Kelvin scale for an ideal reversible cycle.',
    },
    challenge: SCENARIO_2.challenge.firm,
  },
  {
    id: SCENARIO_3.id,
    label: 'Vendor decision',
    prompt: SCENARIO_3.prompt,
    conventionalText:
      'When choosing between Vendor A and Vendor B, you should compare total cost of ownership against uptime needs. Vendor A saves money upfront if your budget is tight, while Vendor B reduces downtime risk with a faster SLA. Weigh both options carefully with your team and send out a shortlist once everyone agrees.',
    answer: {
      text: SCENARIO_3.answer.text,
      why: SCENARIO_3.answer.whyText,
      claimsSummary: [
        'Trade-off highlights SLA risk vs upfront cost; consequential shortlist email stays gated behind explicit approval.',
      ],
    },
    coach: {
      guidingQuestion: SCENARIO_3.coach.guidingQuestion,
      chips: SCENARIO_3.coach.chips,
      hints: SCENARIO_3.coach.hints,
      fullExplanation: SCENARIO_3.answer.text,
    },
    challenge: SCENARIO_3.challenge.firm,
  },
];

export function buildCustomComparePreset(promptText: string): ComparePreset {
  const clean = promptText.trim();
  return {
    id: 'custom-compare',
    label: 'Custom prompt',
    prompt: clean,
    conventionalText: `For "${clean}", there are multiple factors to balance depending on your context, constraints, and goals. Generally you can weigh pros and cons, check relevant examples, and move forward once you feel comfortable with the trade-offs.`,
    answer: {
      text: `Direct approach for "${clean}": define your top constraint first, verify one concrete example, and test the main assumption before deciding.`,
      why: 'Answer mode prioritises a concise, actionable recommendation with transparent reasoning.',
      claimsSummary: ['Demo mode general comparison (no external sources attached).'],
    },
    coach: {
      guidingQuestion: `Before I walk through "${clean}": what part feels clearest to you, and which constraint matters most?`,
      chips: ['Define my goal', 'Check constraints', 'Test an example'],
      hints: [
        'Hint 1: Frame the problem in one testable sentence.',
        'Hint 2: Identify one constraint you cannot compromise on.',
        'Hint 3: Pick one small check you can run in 10 minutes.',
      ],
      fullExplanation: `Clarify your primary goal for "${clean}", evaluate 2 concrete alternatives against it, and pick the lowest-risk test.`,
    },
    challenge: {
      assumptions: [
        'You assume the current framing captures the primary constraint.',
        'You assume one pass is enough without checking counter-evidence.',
      ],
      counterArgument:
        'Jumping straight to a single answer hides assumptions that could reverse the best choice.',
      changeMind:
        'One verified data point or real-world example testing the opposite option.',
      closingQuestion:
        'What evidence would prove your current leading preference wrong?',
    },
  };
}
