import type {
  ChallengeIntensity,
  ChallengeMessageData,
  ClaimRecord,
  CoachMessageData,
  LanguageCode,
  MessageSegment,
} from '../types/app';

export interface ScenarioMetadata {
  id: string;
  title: string;
  subtitle: string;
  prompt: string;
  availableInPhase2: boolean;
}

export interface ScriptedAnswerPayload {
  segments: MessageSegment[];
  whyText: string;
  claims: Record<string, ClaimRecord>;
}

export interface ScenarioOneScript {
  id: string;
  title: string;
  prompt: string;
  answer: ScriptedAnswerPayload;
  coach: Omit<CoachMessageData, 'revealedHints'> & {
    chipResponses: Record<string, string>;
  };
  challenge: Record<ChallengeIntensity, ChallengeMessageData>;
}

export const SCENARIOS_LIST: ScenarioMetadata[] = [
  {
    id: 'college-course',
    title: 'Choosing a college course',
    subtitle: 'Data Science vs Mechanical · Answer / Coach / Challenge',
    prompt: 'Data Science or Mechanical: which should I choose?',
    availableInPhase2: true,
  },
  {
    id: 'thermodynamics',
    title: 'Thermodynamics problem',
    subtitle: 'Coach-led · Progressive hints + full worked solution',
    prompt:
      'Find the maximum Carnot efficiency of an engine operating between 600 K and 300 K.',
    availableInPhase2: true,
  },
  {
    id: 'vendor-decision',
    title: 'Vendor decision',
    subtitle: 'Challenge-led · Includes shortlist email approval gate',
    prompt: 'Should we shortlist Vendor A (lower cost) or Vendor B (faster SLA)?',
    availableInPhase2: true,
  },
  {
    id: 'gst-filing',
    title: 'GST filing steps (Voice)',
    subtitle: 'Answer-led · English / Hindi / Tamil simplified steps',
    prompt: 'What are the monthly GST filing steps for my small shop?',
    availableInPhase2: true,
  },
];

export const SCENARIO_1: ScenarioOneScript = {
  id: 'college-course',
  title: 'Choosing a college course',
  prompt: 'Data Science or Mechanical: which should I choose?',
  answer: {
    segments: [
      {
        text: 'If you enjoy programming and maths, Data Science often has ',
      },
      {
        text: 'stronger entry-level placement outcomes',
        claimId: 's1-claim-1',
      },
      {
        text: '; Mechanical stays strong in core manufacturing and design roles. Both assume ',
      },
      {
        text: 'field growth in your chosen specialisation continues over the next five years',
        claimId: 's1-claim-2',
      },
      {
        text: '. ',
      },
      {
        text: 'Talk to alumni about the curriculum',
        claimId: 's1-claim-3',
      },
      {
        text: ' before locking your preference, as ',
      },
      {
        text: 'starting salary varies noticeably by city and role type',
        claimId: 's1-claim-4',
      },
      {
        text: '.',
      },
    ],
    whyText:
      'Balances your day-to-day interest in coding vs physical systems against entry-level placement sample data, while flagging long-term market and city salary uncertainty.',
    claims: {
      's1-claim-1': {
        id: 's1-claim-1',
        label: 'SOURCED_FACT',
        whyLabeled:
          'Labeled Sourced fact because it summarises an observed pattern from a sample placement document rather than personal opinion.',
        confidence: 'High',
        sources: [
          {
            title: 'College placement report (sample)',
            note: 'Sample placement summary showing higher entry-level software and analytics role volume compared with core engineering cohorts.',
          },
        ],
        reasoning: [
          'Derived from sample campus placement distribution records across computing and core mechanical streams.',
          'Reflects entry-level hiring volume rather than 10-year career progression.',
        ],
      },
      's1-claim-2': {
        id: 's1-claim-2',
        label: 'ASSUMPTION',
        whyLabeled:
          'Labeled Assumption because projecting hiring demand five years ahead relies on an unverified premise about future market stability.',
        confidence: 'Medium',
        sources: [
          {
            title: 'Sector outlook discussion note (sample)',
            note: 'Five-year hiring projections depend on macroeconomic and automation shifts.',
          },
        ],
        reasoning: [
          'Projecting current demand 5 years forward assumes today’s hiring mix persists until graduation.',
        ],
      },
      's1-claim-3': {
        id: 's1-claim-3',
        label: 'SUGGESTION',
        whyLabeled:
          'Labeled Suggestion because it recommends an action you can take rather than stating a verifiable fact.',
        confidence: 'High',
        sources: [
          {
            title: 'Academic advising checklist (sample)',
            note: 'Recent graduates share realistic workload and lab project expectations.',
          },
        ],
        reasoning: [
          'Actionable recommendation to gather firsthand syllabus feedback before submitting college preferences.',
        ],
      },
      's1-claim-4': {
        id: 's1-claim-4',
        label: 'UNCERTAIN',
        whyLabeled:
          'Labeled Uncertain because sample salary sources conflict across cities, company tiers, and role types.',
        confidence: 'Low',
        sources: [
          {
            title: 'City compensation comparison (sample)',
            note: 'Sample reports conflict depending on metro hub, startup vs PSU roles, and cost of living.',
          },
        ],
        reasoning: [
          'Available sample sources show wide variance and conflicting medians across regions.',
        ],
      },
    },
  },
  coach: {
    guidingQuestion: 'Before I suggest anything: what matters most to you right now?',
    chips: ['Job market', 'My interests', 'Cost and location'],
    chipResponses: {
      'Job market':
        'Focusing on job market fit is practical. Notice that early job volume can shift over four years—start with Hint 1 to test whether the daily work fits you too.',
      'My interests':
        'Starting from genuine curiosity makes four years of coursework far easier to sustain. Open Hint 1 to map what kind of problems keep you engaged.',
      'Cost and location':
        'Tuition, lab access, and nearby industry hubs shape real opportunities. Use the hints below to compare both branches concretely.',
    },
    hints: [
      'Hint 1: List 3 things you enjoy doing—for example, debugging code, modelling math problems, or building and testing physical mechanisms.',
      'Hint 2: Compare two actual semester syllabi side by side (first-year and third-year core subjects) and mark which courses excite vs drain you.',
      'Hint 3: Check one real entry-level job posting per field and highlight the daily tools each role asks for.',
    ],
  },
  challenge: {
    gentle: {
      intensity: 'gentle',
      assumptions: [
        'You may be assuming today’s sector demand will keep growing evenly until you graduate.',
        'You might be assuming you will enjoy the full 4-year syllabus based only on high-school impressions.',
      ],
      counterArgument:
        'Choosing mainly for short-term hiring buzz can feel draining if you discover you prefer hands-on hardware design over daily statistical coding—or vice versa.',
      changeMind:
        'If you shadowed both a data analyst and a mechanical design engineer for one afternoon, your reaction to their actual workflow would carry more weight than broad rankings.',
      closingQuestion:
        'Which type of unfinished project would you still feel curious to debug on a Sunday evening?',
    },
    firm: {
      intensity: 'firm',
      assumptions: [
        'You assume demand in your chosen branch will keep growing over the next four to five years.',
        'You assume you will enjoy the core syllabus without having checked actual upper-year courses.',
      ],
      counterArgument:
        'Entry-level placement cycles fluctuate quickly. A graduate excited by mechanical systems often outperforms an unmotivated coding student even in a slower core hiring year.',
      changeMind:
        'Show me two specific third-year courses from either degree that you genuinely want to study, plus one internship path you would pursue in year two.',
      closingQuestion:
        'If starting salaries were identical in both fields next year, which degree would you still pick—and why?',
    },
    tough: {
      intensity: 'tough',
      assumptions: [
        'You assume current hiring demand will keep growing without saturating entry-level roles.',
        'You assume you will enjoy the syllabus without testing a single week of real coursework in either track.',
      ],
      counterArgument:
        'Picking a degree off headline placement averages is one of the fastest ways to burn out by semester three. Crowded tracks push out graduates who only chose them for salary expectations.',
      changeMind:
        'I would stop pushing back only if you have built a small project in Python and a small CAD/mechanics project and can point to concrete evidence of which one held your focus.',
      closingQuestion:
        'What concrete evidence from the past three months proves you want the daily reality of either degree, not just its job title?',
    },
  },
};

export interface ScenarioThreeScript {
  id: string;
  title: string;
  prompt: string;
  answer: {
    text: string;
    whyText: string;
  };
  coach: Omit<CoachMessageData, 'revealedHints'> & {
    chipResponses: Record<string, string>;
  };
  challenge: Record<ChallengeIntensity, ChallengeMessageData>;
  shortlistAction: {
    id: string;
    label: string;
    title: string;
    summary: string;
    recipient: string;
    subject: string;
    draftBody: string;
  };
}

export const SCENARIO_3: ScenarioThreeScript = {
  id: 'vendor-decision',
  title: 'Vendor decision',
  prompt: 'Should we shortlist Vendor A (lower cost) or Vendor B (faster SLA)?',
  answer: {
    text: 'Shortlist Vendor B if downtime directly stalls team output, or Vendor A if your workload tolerates slower response windows and budget cap is binding. Review penalty clauses before emailing the team shortlist.',
    whyText:
      'Separates upfront licence savings from operational downtime cost so the shortlist matches team risk tolerance.',
  },
  coach: {
    guidingQuestion:
      'Before choosing between Vendor A and Vendor B: what failure costs your team more right now?',
    chips: ['Downtime risk', 'Strict budget', 'Onboarding speed'],
    chipResponses: {
      'Downtime risk':
        'If an hour of outage stalls multiple engineers, SLA guarantees often outweigh lower sticker price.',
      'Strict budget':
        'When budget is hard-capped, check whether Vendor A offers paid escalation tiers only when needed.',
      'Onboarding speed':
        'Migration effort can hide in the first 30 days—use the hints below to compare transition cost.',
    },
    hints: [
      'Hint 1: Estimate how many hours per quarter your team actually spends waiting on vendor support.',
      'Hint 2: Check whether Vendor A’s slower SLA still meets your internal uptime target.',
      'Hint 3: Draft a two-option shortlist note with clear risk trade-offs before sending to the team.',
    ],
  },
  challenge: {
    gentle: {
      intensity: 'gentle',
      assumptions: [
        'You may be assuming Vendor A’s lower quote stays cheaper once support delays are counted.',
        'You might be assuming Vendor B delivers its advertised SLA without hidden tier limits.',
      ],
      counterArgument:
        'A low base quote can look attractive on paper while quietly shifting response delays onto your own team.',
      changeMind:
        'Checking one reference call or past incident log from each vendor would clarify whether the SLA gap matters in practice.',
      closingQuestion:
        'If a critical issue happened Friday afternoon, which vendor’s escalation path would your team trust?',
    },
    firm: {
      intensity: 'firm',
      assumptions: [
        'You assume headline pricing and SLA speed are the only two factors deciding total cost.',
        'You assume both vendors integrate with your workflow in roughly the same engineering hours.',
      ],
      counterArgument:
        'Shortlisting purely on price vs SLA misses exit cost and migration time. If Vendor A takes three extra weeks to integrate, the cost advantage vanishes.',
      changeMind:
        'Show a quick TCO estimate including onboarding hours and one verified support reference for each vendor.',
      closingQuestion:
        'What single operational risk would make your team regret this shortlist in six months?',
    },
    tough: {
      intensity: 'tough',
      assumptions: [
        'You assume the shortlist is ready to circulate without testing contract lock-in or migration risk.',
        'You assume stated SLA numbers hold during peak incidents without contractual penalties.',
      ],
      counterArgument:
        'Circulating an unvetted shortlist locks stakeholders around premature numbers and hides operational risk behind a simple cost comparison.',
      changeMind:
        'Verify written SLA breach credits and migration effort estimates before sending a recommendation email to the team.',
      closingQuestion:
        'Why should the team trust this shortlist before verifying migration effort and SLA penalty terms?',
    },
  },
  shortlistAction: {
    id: 'send-shortlist-email',
    label: 'Draft and send shortlist email to team',
    title: 'Approve consequential action: Send shortlist email',
    summary:
      'This will compose and send the vendor shortlist recommendation email to your team mailing list (demo simulation; no external email is sent).',
    recipient: 'product-team@example.org (sample)',
    subject: 'Q2 Vendor Shortlist: Vendor A vs Vendor B',
    draftBody:
      'Hi team,\n\nHere is our two-vendor shortlist for review:\n- Vendor A: Lower upfront cost, slower standard support SLA.\n- Vendor B: Higher cost, faster guaranteed SLA.\n\nRecommendation: Proceed to reference checks with both before final sign-off.\n\nBest,\nDemo User',
  },
};

export interface ScenarioTwoScript {
  id: string;
  title: string;
  prompt: string;
  answer: ScriptedAnswerPayload;
  coach: Omit<CoachMessageData, 'revealedHints'> & {
    chipResponses: Record<string, string>;
  };
  challenge: Record<ChallengeIntensity, ChallengeMessageData>;
}

export const SCENARIO_2: ScenarioTwoScript = {
  id: 'thermodynamics',
  title: 'Thermodynamics problem',
  prompt:
    'Find the maximum Carnot efficiency of an engine operating between 600 K and 300 K.',
  answer: {
    segments: [
      {
        text: 'For an ideal reversible engine between ',
      },
      {
        text: 'reservoir temperatures T_H = 600 K and T_C = 300 K',
        claimId: 's2-claim-1',
      },
      {
        text: ', the maximum Carnot efficiency is η = 1 − (300 / 600) = 0.50 (50%). Remember that ',
      },
      {
        text: 'real engines achieve lower efficiency due to friction and heat losses',
        claimId: 's2-claim-2',
      },
      {
        text: '.',
      },
    ],
    whyText:
      'Uses the Kelvin-scale Carnot efficiency equation η_max = 1 − T_C / T_H and notes the ideal-cycle boundary.',
    claims: {
      's2-claim-1': {
        id: 's2-claim-1',
        label: 'SOURCED_FACT',
        whyLabeled:
          'Labeled Sourced fact because Carnot efficiency directly applies the standard Second Law formula with absolute (Kelvin) temperatures.',
        confidence: 'High',
        sources: [
          {
            title: 'Engineering thermodynamics textbook formula (sample)',
            note: 'Standard Carnot relation: η = 1 − T_C / T_H where temperatures are expressed in Kelvin.',
          },
        ],
        reasoning: [
          'Both given temperatures are already in Kelvin (600 K and 300 K).',
          'Substituting into 1 − 300/600 yields 0.50, or 50%.',
        ],
      },
      's2-claim-2': {
        id: 's2-claim-2',
        label: 'ASSUMPTION',
        whyLabeled:
          'Labeled Assumption because treating 50% as an achievable real-world output assumes zero irreversibilities.',
        confidence: 'High',
        sources: [
          {
            title: 'Cycle irreversibility lab note (sample)',
            note: 'Practical thermal engines experience finite heat transfer and mechanical losses.',
          },
        ],
        reasoning: [
          'Carnot efficiency is a theoretical upper bound rather than an empirical plant measurement.',
        ],
      },
    },
  },
  coach: {
    guidingQuestion:
      'Before computing the number: which temperature ratio controls the Carnot upper bound, and what unit must both temperatures use?',
    chips: ['Kelvin ratio', 'Celsius vs Kelvin', 'Heat rejected'],
    chipResponses: {
      'Kelvin ratio':
        'Correct focus—Carnot efficiency depends on the ratio of cold to hot absolute temperatures (T_C / T_H). Open Hint 1 to check the exact setup.',
      'Celsius vs Kelvin':
        'Crucial check! Carnot’s formula only holds in absolute temperatures (Kelvin). Since 600 K and 300 K are already in Kelvin, check Hint 1 next.',
      'Heat rejected':
        'Efficiency tracks how much absorbed heat is converted rather than rejected to the cold sink. Hint 1 shows the formula step.',
    },
    hints: [
      'Hint 1: Write the Carnot upper bound formula: η_max = 1 − (T_C / T_H), keeping T_C as the lower sink temperature.',
      'Hint 2: Substitute T_C = 300 K and T_H = 600 K so the ratio becomes 300 / 600 = 0.5.',
      'Hint 3: Subtract 0.5 from 1 to get 0.50 (50%), then note why real engines fall below this ideal limit.',
    ],
  },
  challenge: {
    gentle: {
      intensity: 'gentle',
      assumptions: [
        'You may be treating 50% as a practical engine target rather than an ideal reversible ceiling.',
      ],
      counterArgument:
        'Students often plug temperatures into 1 − T_C/T_H mechanically without checking whether the cycle is reversible or if temperatures were in Celsius.',
      changeMind:
        'Confirm both temperatures are absolute Kelvin and explicitly state that 50% is the reversible upper limit.',
      closingQuestion:
        'What physical losses in a real engine keep its measured efficiency below 50%?',
    },
    firm: {
      intensity: 'firm',
      assumptions: [
        'You assume the problem requires only arithmetic without verifying Kelvin units or cycle reversibility.',
        'You assume steady reservoir temperatures throughout heat addition and rejection.',
      ],
      counterArgument:
        'A quick 50% number misses exam deductions if you omit why Carnot holds only for internally and externally reversible cycles.',
      changeMind:
        'State the two reversibility conditions and check what happens if the same numbers were given in °C instead of K.',
      closingQuestion:
        'If the problem stated 600 °C and 300 °C instead of Kelvin, why would 50% be wrong?',
    },
    tough: {
      intensity: 'tough',
      assumptions: [
        'You assume substituting numbers into a memorised formula demonstrates understanding of the Second Law.',
      ],
      counterArgument:
        'Memorising 1 − T_C/T_H fails immediately on multi-stage or non-Carnot problems unless you can justify why entropy generation forces real efficiency strictly lower.',
      changeMind:
        'Derive η_max from zero net entropy change (Q_H/T_H = Q_C/T_C) before reporting 50%.',
      closingQuestion:
        'How does Clausius’s inequality prove no real engine between 600 K and 300 K can exceed 50%?',
    },
  },
};

export interface ScenarioFourLocalized {
  prompt: string;
  segments: MessageSegment[];
  simplifiedText: string;
  whyText: string;
  claims: Record<string, ClaimRecord>;
}

export const SCENARIO_4: {
  id: string;
  title: string;
  byLang: Record<LanguageCode, ScenarioFourLocalized>;
} = {
  id: 'gst-filing',
  title: 'GST filing steps (Voice)',
  byLang: {
    en: {
      prompt: 'What are the monthly GST filing steps for my small shop?',
      segments: [
        {
          text: 'Step 1: Collect your monthly sales bills and ',
        },
        {
          text: 'match purchase invoices against your input tax credit summary',
          claimId: 's4-claim-1',
        },
        {
          text: '. Step 2: Check your return category because ',
        },
        {
          text: 'exact filing due dates depend on your turnover scheme',
          claimId: 's4-claim-2',
        },
        {
          text: '. Step 3: Review totals before submitting on the official GST portal.',
        },
      ],
      simplifiedText:
        '1. Gather this month’s sales and purchase bills. 2. Match input tax credit. 3. Check your due date on the GST portal and submit.',
      whyText:
        'Short step-by-step Answer designed for first-time voice users; highlights where to verify your portal due date.',
      claims: {
        's4-claim-1': {
          id: 's4-claim-1',
          label: 'SUGGESTION',
          whyLabeled:
            'Labeled Suggestion because matching bills before filing helps catch mismatched invoices early.',
          confidence: 'High',
          sources: [
            {
              title: 'Small-shop monthly checklist (sample)',
              note: 'Recommended preparation step prior to filling return tables.',
            },
          ],
          reasoning: [
            'Practical step suggested to prevent invoice mismatch notices.',
          ],
        },
        's4-claim-2': {
          id: 's4-claim-2',
          label: 'UNCERTAIN',
          whyLabeled:
            'Labeled Uncertain because monthly vs quarterly filing dates differ by registration scheme and local extensions.',
          confidence: 'Low',
          sources: [
            {
              title: 'Filing calendar note (sample)',
              note: 'Due dates vary between regular monthly filers and composition/QRMP taxpayers.',
            },
          ],
          reasoning: [
            'Specific deadline cannot be guaranteed without checking your GSTIN filing frequency.',
          ],
        },
      },
    },
    hi: {
      prompt: 'मेरी छोटी दुकान के लिए मासिक GST फाइलिंग के चरण क्या हैं?',
      segments: [
        {
          text: 'चरण 1: अपने मासिक बिक्री बिल एकत्र करें और ',
        },
        {
          text: 'इनपुट टैक्स क्रेडिट के लिए खरीद बिलों का मिलान करें',
          claimId: 's4-claim-1',
        },
        {
          text: '। चरण 2: अपनी रिटर्न श्रेणी जाँचें क्योंकि ',
        },
        {
          text: 'सटीक अंतिम तिथि आपकी टर्नओवर योजना पर निर्भर करती है',
          claimId: 's4-claim-2',
        },
        {
          text: '। चरण 3: पोर्टल पर जमा करने से पहले कुल राशि की समीक्षा करें।',
        },
      ],
      simplifiedText:
        '1. इस महीने के बिक्री और खरीद बिल इकट्ठा करें। 2. टैक्स क्रेडिट मिलाएँ। 3. GST पोर्टल पर अंतिम तिथि देखकर जमा करें।',
      whyText:
        'आवाज़ से पहली बार उपयोग करने वालों के लिए छोटे और स्पष्ट चरण; अंतिम तिथि पोर्टल पर जाँचने का संकेत शामिल है।',
      claims: {
        's4-claim-1': {
          id: 's4-claim-1',
          label: 'SUGGESTION',
          whyLabeled:
            'यह एक व्यावहारिक सुझाव (Suggestion) है ताकि फाइलिंग से पहले बिलों का अंतर पकड़ा जा सके।',
          confidence: 'High',
          sources: [
            {
              title: 'दुकान मासिक जाँच सूची (नमूना)',
              note: 'रिटर्न भरने से पहले तैयार करने का सामान्य चरण।',
            },
          ],
          reasoning: ['बिलों के मिलान से त्रुटियाँ कम होती हैं।'],
        },
        's4-claim-2': {
          id: 's4-claim-2',
          label: 'UNCERTAIN',
          whyLabeled:
            'मासिक और त्रैमासिक योजनाओं में तारीखें बदलती हैं, इसलिए इसे अनिश्चित (Uncertain) चिह्नित किया गया है।',
          confidence: 'Low',
          sources: [
            {
              title: 'फाइलिंग कैलेंडर नोट (नमूना)',
              note: 'नियमित और QRMP करदाताओं की अंतिम तिथियाँ अलग हो सकती हैं।',
            },
          ],
          reasoning: ['सही तिथि आपके पंजीकरण प्रकार पर निर्भर करती है।'],
        },
      },
    },
    ta: {
      prompt: 'என் சிறிய கடைக்கான மாதாந்திர GST தாக்கல் படிகள் என்ன?',
      segments: [
        {
          text: 'படி 1: இந்த மாத விற்பனை பில்களைச் சேகரித்து ',
        },
        {
          text: 'உள்ளீட்டு வரி வரவுக்கு (ITC) கொள்முதல் பில்களை ஒப்பிட்டுப் பாருங்கள்',
          claimId: 's4-claim-1',
        },
        {
          text: '. படி 2: உங்கள் கணக்கு வகையைச் சரிபாருங்கள், ஏனெனில் ',
        },
        {
          text: 'சரியான கடைசி தேதி உங்கள் விற்றுமுதல் திட்டத்தைப் பொறுத்தது',
          claimId: 's4-claim-2',
        },
        {
          text: '. படி 3: GST தளத்தில் சமர்ப்பிக்கும் முன் மொத்தத் தொகையைச் சரிபாருங்கள்.',
        },
      ],
      simplifiedText:
        '1. இந்த மாத விற்பனை மற்றும் கொள்முதல் பில்களை எடுங்கள். 2. வரி வரவை ஒப்பிடுங்கள். 3. GST தளத்தில் கடைசி தேதியைச் சரிபார்த்து சமர்ப்பியுங்கள்.',
      whyText:
        'குரல் வழி முதல் முறை பயன்படுத்துவோருக்கான எளிய படிகள்; கடைசி தேதியை தளத்தில் உறுதிப்படுத்த நினைவூட்டுகிறது.',
      claims: {
        's4-claim-1': {
          id: 's4-claim-1',
          label: 'SUGGESTION',
          whyLabeled:
            'தாக்கல் செய்வதற்கு முன் பில் பிழைகளைத் தவிர்க்க இது ஒரு நடைமுறைப் பரிந்துரை (Suggestion).',
          confidence: 'High',
          sources: [
            {
              title: 'சிறிய கடை மாதாந்திர சரிபார்ப்புப் பட்டியல் (மாதிரி)',
              note: 'வரிப் படிவத்திற்கு முன் தயாரிப்புப் படி.',
            },
          ],
          reasoning: ['பில்களை ஒப்பிடுவது முரண்பாடுகளைக் குறைக்கும்.'],
        },
        's4-claim-2': {
          id: 's4-claim-2',
          label: 'UNCERTAIN',
          whyLabeled:
            'மாதாந்திர மற்றும் காலாண்டுத் திட்டங்களுக்கு தேதிகள் மாறுபடுவதால் இது உறுதிப்படுத்தப்படாதது (Uncertain) எனக் குறிக்கப்பட்டது.',
          confidence: 'Low',
          sources: [
            {
              title: 'தாக்கல் கால அட்டவணைக் குறிப்பு (மாதிரி)',
              note: 'உங்கள் GSTIN திட்ட வகையைப் பொறுத்து கடைசி தேதி மாறும்.',
            },
          ],
          reasoning: ['அதிகாரப்பூர்வ தளத்தில் உங்கள் திட்டத் தேதியைச் சரிபார்க்கவும்.'],
        },
      },
    },
  },
};
