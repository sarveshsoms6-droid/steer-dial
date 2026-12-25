import type { InteractionMode, TrustLabelKind } from '../types/app';

export type JourneyStageName =
  | 'Start'
  | 'Set the mode'
  | 'Interact'
  | 'Check'
  | 'Finish';

export interface JourneyStage {
  stage: JourneyStageName;
  featureUsed: string;
  caption: string;
  userPrompt: string;
  activeMode: InteractionMode;
  demoHeading: string;
  demoBody: string;
  chips?: string[];
  claimPreview?: {
    text: string;
    label: TrustLabelKind;
    note: string;
  };
  authorityNote?: string;
}

export interface PersonaJourney {
  id: 'priya' | 'arun' | 'meenakshi';
  tabLabel: string;
  roleSubtitle: string;
  goal: string;
  scenarioTarget: 'college-course' | 'thermodynamics' | 'vendor-decision';
  stages: JourneyStage[];
}

export const PERSONA_JOURNEYS: PersonaJourney[] = [
  {
    id: 'priya',
    tabLabel: 'Priya the student',
    roleSubtitle: 'First-year engineering student · Exam prep & course guidance',
    goal: 'Build real understanding of Carnot efficiency instead of copying a formula.',
    scenarioTarget: 'thermodynamics',
    stages: [
      {
        stage: 'Start',
        featureUsed: 'Mode Suggestion Chip',
        caption:
          'Priya types a thermodynamics exam question; a dismissible suggestion asks if she wants Coach mode instead of auto-switching.',
        userPrompt:
          'Find the maximum Carnot efficiency of an engine operating between 600 K and 300 K.',
        activeMode: 'answer',
        demoHeading: 'This looks like exam prep. Try Coach?',
        demoBody:
          'Suggestion chip offers [Switch] and [Not now] so Priya decides how the AI helps.',
      },
      {
        stage: 'Set the mode',
        featureUsed: 'Steer Dialed (Coach)',
        caption:
          'Priya clicks Coach on Steer Dialed; context is preserved and an Undo toast confirms the switch.',
        userPrompt: 'Switched to Coach. Context kept.',
        activeMode: 'coach',
        demoHeading: 'Dial set to Coach',
        demoBody:
          'AI priority shifts from giving the final number (50%) to guiding Priya step by step.',
      },
      {
        stage: 'Interact',
        featureUsed: 'Guiding Question + Progressive Hints',
        caption:
          'She selects the "Celsius vs Kelvin" chip and reveals Hint 1 and Hint 2 to derive η_max = 1 − (300/600) herself.',
        userPrompt: 'Chip selected: Celsius vs Kelvin',
        activeMode: 'coach',
        demoHeading:
          'Before computing the number: which temperature ratio controls the Carnot upper bound?',
        demoBody:
          'Hint 1: Write η_max = 1 − (T_C / T_H) with absolute Kelvin temperatures. Hint 2: Substitute 300 / 600 = 0.5.',
        chips: ['Kelvin ratio', 'Celsius vs Kelvin', 'Heat rejected'],
      },
      {
        stage: 'Check',
        featureUsed: 'Trust Inspector + "I\'m stuck" Exit',
        caption:
          'Priya unlocks the full worked explanation and taps the Assumption claim to inspect why real engines fall below 50%.',
        userPrompt: 'Opened Trust Inspector on Claim 2',
        activeMode: 'answer',
        demoHeading: 'Claim 2 · Assumption (High confidence)',
        demoBody:
          'Real engines operate below 50% due to friction and finite temperature differences.',
        claimPreview: {
          text: 'real engines achieve lower efficiency due to friction and heat losses',
          label: 'ASSUMPTION',
          note: 'Carnot efficiency is an ideal reversible ceiling (sample textbook note).',
        },
      },
      {
        stage: 'Finish',
        featureUsed: 'Opt-in Memory Boundary',
        caption:
          'Memory stays off by default, so Priya keeps the derivation notes without unsolicited background profiling.',
        userPrompt: 'Memory: off',
        activeMode: 'coach',
        demoHeading: 'Session complete under student control',
        demoBody:
          'Priya solved the problem using progressive hints and verified the ideal-cycle assumption.',
        authorityNote: 'Memory remains opt-in (Off) unless Priya turns it on in Settings.',
      },
    ],
  },
  {
    id: 'arun',
    tabLabel: 'Arun the product manager',
    roleSubtitle: 'Product lead · High-stakes vendor shortlisting',
    goal: 'Stress-test a vendor recommendation before circulating it to the team.',
    scenarioTarget: 'vendor-decision',
    stages: [
      {
        stage: 'Start',
        featureUsed: 'Mode Suggestion Chip',
        caption:
          'Arun drafts a vendor comparison prompt; a suggestion chip flags it as a key decision and offers Challenge mode.',
        userPrompt:
          'Should we shortlist Vendor A (lower cost) or Vendor B (faster SLA)?',
        activeMode: 'answer',
        demoHeading: 'This is a big decision. Try Challenge?',
        demoBody:
          'Arun stays in control and opts into Challenge mode with one tap.',
      },
      {
        stage: 'Set the mode',
        featureUsed: 'Steer Dialed (Challenge) + Intensity Slider',
        caption:
          'Arun selects Challenge and sets Intensity to Firm (with Gentle and Tough one drag away).',
        userPrompt: 'Challenge · Intensity: Firm',
        activeMode: 'challenge',
        demoHeading: 'Dial set to Challenge (Firm)',
        demoBody:
          'The response restructures into Assumptions I notice, Counter-argument, What would change my mind, and a closing check.',
      },
      {
        stage: 'Interact',
        featureUsed: 'Assumptions + Intensity Escalation (Tough)',
        caption:
          'Arun moves the intensity slider to Tough to surface migration hours and contract penalty blind spots.',
        userPrompt: 'Adjusted Intensity -> Tough',
        activeMode: 'challenge',
        demoHeading: 'Assumptions I notice',
        demoBody:
          'You assume headline pricing and SLA speed are the only drivers, without testing contract lock-in or migration hours.',
      },
      {
        stage: 'Check',
        featureUsed: 'Redirect + Flagging',
        caption:
          'Arun uses Redirect ("Try a different approach") to get a weighted cost-vs-SLA checklist before drafting the team note.',
        userPrompt: 'Action: Redirect (Try a different approach)',
        activeMode: 'challenge',
        demoHeading: 'Different approach: weighted scoring matrix',
        demoBody:
          'Compares licence quote, estimated migration hours, and written SLA breach credits.',
        claimPreview: {
          text: 'stated SLA numbers hold during peak incidents without contractual penalties',
          label: 'UNCERTAIN',
          note: 'Needs verification against each vendor contract before sending.',
        },
      },
      {
        stage: 'Finish',
        featureUsed: 'Human Authority Approval Modal',
        caption:
          'Clicking "Draft and send shortlist email to team" triggers an explicit approval modal with Approve, Edit, and Cancel.',
        userPrompt: 'Action: Draft and send shortlist email to team',
        activeMode: 'challenge',
        demoHeading: 'Approval checkpoint required before sending',
        demoBody:
          'Arun reviews recipient, edits the draft body inline, and clicks Approve (nothing sends without explicit consent).',
        authorityNote:
          'Permission "AI may send messages only after my approval" is locked on.',
      },
    ],
  },
  {
    id: 'meenakshi',
    tabLabel: 'Meenakshi the shop owner',
    roleSubtitle: 'First-time voice user · Monthly GST filing steps',
    goal: 'Get plain-language steps in Tamil/English without dense jargon or surprises.',
    scenarioTarget: 'college-course',
    stages: [
      {
        stage: 'Start',
        featureUsed: 'Voice Input (Web Speech / Demo Fallback)',
        caption:
          'Meenakshi taps Voice in her preferred language (ta-IN / hi-IN / en) to ask for monthly GST filing steps.',
        userPrompt: 'Voice prompt: Monthly GST filing steps (ta-IN / simplified)',
        activeMode: 'answer',
        demoHeading: 'Voice input ready (with offline demo fallback)',
        demoBody:
          'Works directly via browser speech recognition or a simulated demo voice button when unsupported.',
      },
      {
        stage: 'Set the mode',
        featureUsed: 'Steer Dialed (Answer) + Simplified Explanations',
        caption:
          'Meenakshi keeps Answer mode on with Simplified Explanations enabled so steps stay short and clear.',
        userPrompt: 'Simplified mode: On · Language: Tamil (demo)',
        activeMode: 'answer',
        demoHeading: 'Dial set to Answer · Plain-language mode',
        demoBody:
          'Avoids long technical paragraphs and keeps sentences direct and scannable.',
      },
      {
        stage: 'Interact',
        featureUsed: 'Read Aloud + Stop Interrupt',
        caption:
          'The steps are read aloud cleanly, and a visible Stop button lets Meenakshi pause immediately anytime.',
        userPrompt: 'Step 1: Match sales invoices · Step 2: Check input tax credit',
        activeMode: 'answer',
        demoHeading: 'Short numbered checklist',
        demoBody:
          '1) Collect monthly bill totals. 2) Check purchase GST credits. 3) Review summary before filing.',
      },
      {
        stage: 'Check',
        featureUsed: 'Trust Signal (Suggestion vs Uncertain)',
        caption:
          'A wavy Uncertain underline flags that filing cut-off dates can vary by return category, reminding her to check the portal.',
        userPrompt: 'Tapped claim cue on filing deadline',
        activeMode: 'answer',
        demoHeading: 'Quiet cue: Verify due date on GST portal',
        demoBody:
          'Labels use icon + underline style + number so colour is never the only cue.',
        claimPreview: {
          text: 'monthly filing due dates depend on your turnover scheme',
          label: 'UNCERTAIN',
          note: 'Confirm your exact category deadline on the official portal.',
        },
      },
      {
        stage: 'Finish',
        featureUsed: 'Low-Bandwidth Mode',
        caption:
          'With Low-bandwidth on, animations and streaming stay off for fast, text-first reliability on mobile data.',
        userPrompt: 'Low-bandwidth: On',
        activeMode: 'answer',
        demoHeading: 'Ready to file independently',
        demoBody:
          'Meenakshi completes her checklist quickly without heavy assets or unrequested actions.',
        authorityNote: 'Demo scope note: Tamil & Hindi scripts are limited to demo scenarios.',
      },
    ],
  },
];
