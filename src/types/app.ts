export type InteractionMode = 'answer' | 'coach' | 'challenge';

export type ChallengeIntensity = 'gentle' | 'firm' | 'tough';

export type ThemeMode = 'light' | 'dark';

export type LanguageCode = 'en' | 'hi' | 'ta';

export type LabelDensity = 'all' | 'key' | 'off';

export type TrustLabelKind =
  | 'SOURCED_FACT'
  | 'SUGGESTION'
  | 'ASSUMPTION'
  | 'UNCERTAIN'
  | 'DISPUTED';

export interface TrustSource {
  title: string;
  note: string;
}

export interface ClaimRecord {
  id: string;
  label: TrustLabelKind;
  originalLabel?: TrustLabelKind;
  whyLabeled: string;
  confidence: 'High' | 'Medium' | 'Low';
  sources: TrustSource[];
  reasoning: string[];
}

export interface MessageSegment {
  text: string;
  claimId?: string;
}

export interface AttachmentChip {
  id: string;
  name: string;
  kind: 'image' | 'document';
}

export interface CoachMessageData {
  guidingQuestion: string;
  chips: string[];
  selectedChip?: string;
  chipFollowUp?: string;
  hints: string[];
  revealedHints: number;
  stuckResolved?: boolean;
}

export interface ChallengeMessageData {
  intensity: ChallengeIntensity;
  assumptions: string[];
  counterArgument: string;
  changeMind: string;
  closingQuestion: string;
}

export interface ChatMessageRecord {
  id: string;
  role: 'user' | 'assistant';
  mode?: InteractionMode;
  chatboxMode?: InteractionMode;
  scenarioId?: string;
  segments: MessageSegment[];
  whyText?: string;
  coachData?: CoachMessageData;
  challengeData?: ChallengeMessageData;
  attachments?: AttachmentChip[];
  recheckClaimId?: string;
  consequentialAction?: {
    id: string;
    label: string;
  };
  usedMemory?: string[];
  simplifiedText?: string;
  rejectedReason?: string;
  stoppedText?: string;
  isFallbackNote?: string;
  createdAt: number;
}

export interface FlagRecord {
  claimId: string;
  reason: string;
  createdAt: number;
}

export interface MemoryItem {
  id: string;
  label: string;
}

export interface PendingApproval {
  id: string;
  title: string;
  summary: string;
  recipient: string;
  subject: string;
  draftBody: string;
}

export interface UndoEntry {
  id: string;
  description: string;
  previousMode: InteractionMode;
  addedMessageIds?: string[];
}
