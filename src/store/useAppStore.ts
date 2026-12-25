import { create } from 'zustand';
import {
  buildRedirectMessage,
  buildScenario1AssistantMessage,
  buildScenario2AssistantMessage,
  buildScenario3AssistantMessage,
  buildScenario4AssistantMessage,
  buildStuckExplanationMessage,
  generateDemoReply,
  matchScenarioId,
} from '../ai/demoEngine';
import { SCENARIO_1, SCENARIO_2, SCENARIO_3, SCENARIO_4 } from '../data/scenarios';
import type {
  AttachmentChip,
  ChallengeIntensity,
  ChatMessageRecord,
  ClaimRecord,
  FlagRecord,
  InteractionMode,
  LabelDensity,
  LanguageCode,
  MemoryItem,
  PendingApproval,
  ThemeMode,
  TrustLabelKind,
  UndoEntry,
} from '../types/app';

export interface ToastBanner {
  id: string;
  message: string;
  canUndo: boolean;
}

export interface FlagUndoState {
  claimId: string;
  previousLabel: TrustLabelKind;
  flagCreatedAt: number;
  followUpMessageId: string;
}

export interface AppState {
  theme: ThemeMode;
  mode: InteractionMode;
  intensity: ChallengeIntensity;
  activeScenarioId: string | null;
  messages: ChatMessageRecord[];
  claims: Record<string, ClaimRecord>;
  selectedClaimId: string | null;
  flags: FlagRecord[];
  lastFlagUndo: FlagUndoState | null;
  memoryEnabled: boolean;
  memoryItems: MemoryItem[];
  allowDraftMessages: boolean;
  language: LanguageCode;
  lowBandwidth: boolean;
  simplified: boolean;
  labelDensity: LabelDensity;
  suggestionsEnabled: boolean;
  pendingApproval: PendingApproval | null;
  streamingMessageId: string | null;
  stoppedMessageIds: Record<string, boolean>;
  editDraftRequest: string | null;
  guidedDemoStep: number | null;
  undoStack: UndoEntry[];
  toast: ToastBanner | null;

  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  setMode: (mode: InteractionMode) => void;
  switchModeWithToast: (mode: InteractionMode) => void;
  undoLastModeChange: () => void;
  dismissToast: () => void;
  setIntensity: (intensity: ChallengeIntensity) => void;
  setLabelDensity: (density: LabelDensity) => void;
  setSuggestionsEnabled: (enabled: boolean) => void;
  setAllowDraftMessages: (enabled: boolean) => void;
  setLanguage: (language: LanguageCode) => void;
  setLowBandwidth: (enabled: boolean) => void;
  setSimplified: (enabled: boolean) => void;
  selectClaim: (claimId: string | null) => void;
  flagClaim: (claimId: string, reason: string) => void;
  undoLastFlag: () => void;
  requestClaimRecheck: (claimId: string) => void;

  // Human Authority & Streaming controls
  setStreamingMessageId: (id: string | null) => void;
  stopStreaming: () => void;
  rejectMessage: (messageId: string, reason: string) => void;
  restoreMessage: (messageId: string) => void;
  redirectMessage: (messageId: string) => void;
  requestEditQuestionForMessage: (messageId: string) => void;
  clearEditDraftRequest: () => void;

  // Approval checkpoint controls (ONLY for consequential actions)
  openShortlistApprovalModal: () => void;
  approvePendingAction: (editedBody: string) => void;
  cancelPendingAction: () => void;

  // Opt-in Contextual Memory controls
  setMemoryEnabled: (enabled: boolean) => void;
  addMemoryItem: (label: string) => void;
  updateMemoryItem: (id: string, label: string) => void;
  deleteMemoryItem: (id: string) => void;
  eraseAllMemory: () => void;
  removeUsedMemoryFromMessage: (messageId: string, memoryLabel: string) => void;

  // Guided demo walkthrough
  startGuidedDemo: () => void;
  setGuidedDemoStep: (step: number | null) => void;

  // Scenarios & Chat
  initScenario1IfEmpty: () => void;
  loadScenario1: () => void;
  loadScenario2: () => void;
  loadScenario3: () => void;
  loadScenario4: () => void;
  startNewChat: () => void;
  sendUserMessage: (text: string, attachments?: AttachmentChip[]) => string | null;
  selectCoachChip: (messageId: string, chip: string) => void;
  revealNextHint: (messageId: string) => void;
  triggerStuckExplanation: (messageId: string) => void;
  resetDemo: () => void;
}

const MODE_DISPLAY_NAME: Record<InteractionMode, string> = {
  answer: 'Answer',
  coach: 'Coach',
  challenge: 'Challenge',
};

const LABEL_DISPLAY_NAME: Record<TrustLabelKind, string> = {
  SOURCED_FACT: 'Sourced fact',
  SUGGESTION: 'Suggestion',
  ASSUMPTION: 'Assumption',
  UNCERTAIN: 'Uncertain',
  DISPUTED: 'Disputed by you',
};

const INITIAL_MEMORY_ITEMS: MemoryItem[] = [
  { id: 'mem-1', label: 'Prefers simple explanations' },
  { id: 'mem-2', label: 'Studying mechanical engineering' },
];

const getInitialTheme = (): ThemeMode => {
  if (typeof window === 'undefined') return 'light';
  try {
    const stored = window.localStorage.getItem('interaction-dial-theme');
    if (stored === 'dark' || stored === 'light') return stored;
    if (window.matchMedia?.('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
  } catch {
    // Ignore storage access errors in restricted contexts
  }
  return 'light';
};

const makeId = (prefix: string) =>
  `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

function buildScenario1Seed(
  mode: InteractionMode,
  intensity: ChallengeIntensity,
  memoryEnabled: boolean,
  memoryItems: MemoryItem[]
): {
  messages: ChatMessageRecord[];
  claims: Record<string, ClaimRecord>;
} {
  const userMessage: ChatMessageRecord = {
    id: makeId('msg-user'),
    role: 'user',
    chatboxMode: mode,
    scenarioId: SCENARIO_1.id,
    segments: [{ text: SCENARIO_1.prompt }],
    createdAt: Date.now() - 1000,
  };
  const usedMemory =
    memoryEnabled && memoryItems.length > 0
      ? [
          (
            memoryItems.find((m) =>
              m.label.toLowerCase().includes('mechanical')
            ) ?? memoryItems[0]
          ).label,
        ]
      : undefined;

  const aiReply = buildScenario1AssistantMessage(mode, intensity, usedMemory);
  return {
    messages: [userMessage, { ...aiReply.message, chatboxMode: mode }],
    claims: aiReply.claims,
  };
}

function buildScenario2Seed(
  mode: InteractionMode,
  intensity: ChallengeIntensity,
  memoryEnabled: boolean,
  memoryItems: MemoryItem[]
): {
  messages: ChatMessageRecord[];
  claims: Record<string, ClaimRecord>;
} {
  const userMessage: ChatMessageRecord = {
    id: makeId('msg-user'),
    role: 'user',
    chatboxMode: mode,
    scenarioId: SCENARIO_2.id,
    segments: [{ text: SCENARIO_2.prompt }],
    createdAt: Date.now() - 1000,
  };
  const usedMemory =
    memoryEnabled && memoryItems.length > 0 ? [memoryItems[0].label] : undefined;

  const aiReply = buildScenario2AssistantMessage(mode, intensity, usedMemory);
  return {
    messages: [userMessage, { ...aiReply.message, chatboxMode: mode }],
    claims: aiReply.claims,
  };
}

function buildScenario3Seed(
  mode: InteractionMode,
  intensity: ChallengeIntensity,
  memoryEnabled: boolean,
  memoryItems: MemoryItem[]
): {
  messages: ChatMessageRecord[];
  claims: Record<string, ClaimRecord>;
} {
  const userMessage: ChatMessageRecord = {
    id: makeId('msg-user'),
    role: 'user',
    chatboxMode: mode,
    scenarioId: SCENARIO_3.id,
    segments: [{ text: SCENARIO_3.prompt }],
    createdAt: Date.now() - 1000,
  };
  const usedMemory =
    memoryEnabled && memoryItems.length > 0 ? [memoryItems[0].label] : undefined;

  const aiReply = buildScenario3AssistantMessage(mode, intensity, usedMemory);
  return {
    messages: [userMessage, { ...aiReply.message, chatboxMode: mode }],
    claims: aiReply.claims,
  };
}

function buildScenario4Seed(
  language: LanguageCode,
  memoryEnabled: boolean,
  memoryItems: MemoryItem[]
): {
  messages: ChatMessageRecord[];
  claims: Record<string, ClaimRecord>;
} {
  const localized = SCENARIO_4.byLang[language] ?? SCENARIO_4.byLang.en;
  const userMessage: ChatMessageRecord = {
    id: makeId('msg-user'),
    role: 'user',
    chatboxMode: 'answer',
    scenarioId: SCENARIO_4.id,
    segments: [{ text: localized.prompt }],
    createdAt: Date.now() - 1000,
  };
  const usedMemory =
    memoryEnabled && memoryItems.length > 0 ? [memoryItems[0].label] : undefined;

  const aiReply = buildScenario4AssistantMessage(language, usedMemory);
  return {
    messages: [userMessage, { ...aiReply.message, chatboxMode: 'answer' }],
    claims: aiReply.claims,
  };
}

function findClaimSnippet(messages: ChatMessageRecord[], claimId: string): string {
  for (const msg of messages) {
    for (const seg of msg.segments) {
      if (seg.claimId === claimId) {
        return seg.text;
      }
    }
  }
  return 'that claim';
}

export const useAppStore = create<AppState>((set, get) => ({
  theme: getInitialTheme(),
  mode: 'answer',
  intensity: 'firm',
  activeScenarioId: null,
  messages: [],
  claims: {},
  selectedClaimId: null,
  flags: [],
  lastFlagUndo: null,
  memoryEnabled: false,
  memoryItems: INITIAL_MEMORY_ITEMS,
  allowDraftMessages: true,
  language: 'en',
  lowBandwidth: false,
  simplified: false,
  labelDensity: 'all',
  suggestionsEnabled: true,
  pendingApproval: null,
  streamingMessageId: null,
  stoppedMessageIds: {},
  editDraftRequest: null,
  guidedDemoStep: null,
  undoStack: [],
  toast: null,

  setTheme: (theme) => set({ theme }),
  toggleTheme: () =>
    set((state) => ({
      theme: state.theme === 'light' ? 'dark' : 'light',
    })),

  setMode: (mode) => set({ mode }),

  switchModeWithToast: (nextMode) => {
    const state = get();
    if (nextMode === state.mode) return;

    const previousMode = state.mode;
    const lastUserMessage = [...state.messages]
      .reverse()
      .find((m) => m.role === 'user');

    const nextBoxUserMessages = state.messages.filter(
      (m) =>
        m.role === 'user' && (m.chatboxMode ?? m.mode ?? 'answer') === nextMode
    );
    const latestUserInNextBox =
      nextBoxUserMessages[nextBoxUserMessages.length - 1];

    let addedMessages: ChatMessageRecord[] = [];
    let mergedClaims = { ...state.claims };

    if (lastUserMessage) {
      const promptText = lastUserMessage.segments.map((s) => s.text).join('');
      const nextBoxPrompt = latestUserInNextBox?.segments
        .map((s) => s.text)
        .join('');

      if (!latestUserInNextBox || nextBoxPrompt !== promptText) {
        const carriedUserMsg: ChatMessageRecord = {
          id: makeId('msg-user-ctx'),
          role: 'user',
          chatboxMode: nextMode,
          scenarioId: lastUserMessage.scenarioId,
          segments: [{ text: promptText }],
          attachments: lastUserMessage.attachments,
          createdAt: Date.now() - 50,
        };
        const reply = generateDemoReply(
          promptText,
          nextMode,
          state.intensity,
          state.activeScenarioId,
          { enabled: state.memoryEnabled, items: state.memoryItems },
          state.language
        );
        addedMessages = [
          carriedUserMsg,
          { ...reply.message, chatboxMode: nextMode },
        ];
        mergedClaims = { ...mergedClaims, ...reply.claims };
      }
    }

    const undoEntry: UndoEntry = {
      id: makeId('undo'),
      description: `Switched from ${MODE_DISPLAY_NAME[previousMode]} to ${MODE_DISPLAY_NAME[nextMode]}`,
      previousMode,
      addedMessageIds: addedMessages.map((m) => m.id),
    };

    const streamingCandidate = addedMessages.find((m) => m.role === 'assistant');

    set({
      mode: nextMode,
      selectedClaimId: null,
      messages: [...state.messages, ...addedMessages],
      claims: mergedClaims,
      streamingMessageId: streamingCandidate?.id ?? null,
      undoStack: [...state.undoStack, undoEntry],
      toast: {
        id: makeId('toast'),
        message: `Switched to ${MODE_DISPLAY_NAME[nextMode]}. Context kept.`,
        canUndo: true,
      },
    });
  },

  undoLastModeChange: () => {
    const state = get();
    const lastUndo = state.undoStack[state.undoStack.length - 1];
    if (!lastUndo) return;

    const removeSet = new Set(lastUndo.addedMessageIds ?? []);
    const restoredMessages =
      removeSet.size > 0
        ? state.messages.filter((m) => !removeSet.has(m.id))
        : state.messages;

    set({
      mode: lastUndo.previousMode,
      messages: restoredMessages,
      streamingMessageId: null,
      undoStack: state.undoStack.slice(0, -1),
      toast: {
        id: makeId('toast'),
        message: `Restored ${MODE_DISPLAY_NAME[lastUndo.previousMode]} mode.`,
        canUndo: false,
      },
    });
  },

  dismissToast: () => set({ toast: null }),

  setIntensity: (intensity) => {
    const state = get();
    if (intensity === state.intensity) return;

    let targetIdx = -1;
    for (let i = state.messages.length - 1; i >= 0; i--) {
      const msg = state.messages[i];
      if (
        msg.role === 'assistant' &&
        msg.mode === 'challenge' &&
        (msg.chatboxMode ?? msg.mode) === 'challenge'
      ) {
        targetIdx = i;
        break;
      }
    }
    const lastMsg = targetIdx >= 0 ? state.messages[targetIdx] : null;

    if (lastMsg) {
      const lastUser = [...state.messages]
        .reverse()
        .find((m) => m.role === 'user');
      const promptText = lastUser ? lastUser.segments.map((s) => s.text).join('') : '';
      const updatedReply = generateDemoReply(
        promptText,
        'challenge',
        intensity,
        lastMsg.scenarioId ?? state.activeScenarioId,
        { enabled: state.memoryEnabled, items: state.memoryItems },
        state.language
      );

      const updatedMessages = [...state.messages];
      updatedMessages[targetIdx] = {
        ...lastMsg,
        segments: updatedReply.message.segments,
        challengeData: updatedReply.message.challengeData,
      };

      set({ intensity, messages: updatedMessages });
      return;
    }

    set({ intensity });
  },

  setLabelDensity: (labelDensity) =>
    set((state) => ({
      labelDensity,
      selectedClaimId: labelDensity === 'off' ? null : state.selectedClaimId,
    })),

  setSuggestionsEnabled: (suggestionsEnabled) => set({ suggestionsEnabled }),
  setAllowDraftMessages: (allowDraftMessages) => set({ allowDraftMessages }),
  setLanguage: (language) => {
    const state = get();
    if (state.activeScenarioId === SCENARIO_4.id) {
      const seeded = buildScenario4Seed(
        language,
        state.memoryEnabled,
        state.memoryItems
      );
      set({
        language,
        messages: seeded.messages,
        claims: { ...state.claims, ...seeded.claims },
      });
      return;
    }
    set({ language });
  },
  setLowBandwidth: (lowBandwidth) => set({ lowBandwidth }),
  setSimplified: (simplified) => set({ simplified }),
  selectClaim: (selectedClaimId) => set({ selectedClaimId }),

  flagClaim: (claimId, reason) => {
    const state = get();
    const targetClaim = state.claims[claimId];
    if (!targetClaim) return;

    const previousLabel = targetClaim.label;
    const snippet = findClaimSnippet(state.messages, claimId);
    const createdAt = Date.now();
    const followUpId = makeId('msg-flag-rev');

    const revisedFollowUp: ChatMessageRecord = {
      id: followUpId,
      role: 'assistant',
      mode: 'answer',
      chatboxMode: state.mode,
      recheckClaimId: claimId,
      segments: [
        {
          text: `Revision after your flag (${reason}): I updated "${snippet}" from ${LABEL_DISPLAY_NAME[previousLabel]} to Disputed by you. Rather than treating that statement as settled, verify it directly against primary course handbooks or current local placement data. Would you like me to re-check this point?`,
        },
      ],
      createdAt,
    };

    const updatedClaim: ClaimRecord = {
      ...targetClaim,
      originalLabel: targetClaim.originalLabel ?? previousLabel,
      label: 'DISPUTED',
      whyLabeled: `Marked Disputed by you (${reason}). Earlier label was ${LABEL_DISPLAY_NAME[previousLabel]}.`,
    };

    set({
      claims: {
        ...state.claims,
        [claimId]: updatedClaim,
      },
      flags: [...state.flags, { claimId, reason, createdAt }],
      messages: [...state.messages, revisedFollowUp],
      lastFlagUndo: {
        claimId,
        previousLabel,
        flagCreatedAt: createdAt,
        followUpMessageId: followUpId,
      },
    });
  },

  undoLastFlag: () => {
    const state = get();
    const undo = state.lastFlagUndo;
    if (!undo) return;

    const claim = state.claims[undo.claimId];
    if (!claim) {
      set({ lastFlagUndo: null });
      return;
    }

    const restoredLabel = undo.previousLabel;
    const restoredWhy =
      SCENARIO_1.answer.claims[undo.claimId]?.whyLabeled ??
      `Restored ${LABEL_DISPLAY_NAME[restoredLabel]} label.`;

    set({
      claims: {
        ...state.claims,
        [undo.claimId]: {
          ...claim,
          label: restoredLabel,
          whyLabeled: restoredWhy,
        },
      },
      flags: state.flags.filter(
        (f) => !(f.claimId === undo.claimId && f.createdAt === undo.flagCreatedAt)
      ),
      messages: state.messages.filter((m) => m.id !== undo.followUpMessageId),
      lastFlagUndo: null,
    });
  },

  requestClaimRecheck: (claimId) => {
    const state = get();
    const snippet = findClaimSnippet(state.messages, claimId);
    const recheckMsg: ChatMessageRecord = {
      id: makeId('msg-recheck'),
      role: 'assistant',
      mode: 'answer',
      chatboxMode: state.mode,
      segments: [
        {
          text: `Re-check summary for "${snippet}": In offline demo mode, source notes come from sample records only—confirm exact figures against your shortlisted department's official placement report before deciding.`,
        },
      ],
      createdAt: Date.now(),
    };
    set({
      messages: [...state.messages, recheckMsg],
    });
  },

  setStreamingMessageId: (streamingMessageId) => set({ streamingMessageId }),

  stopStreaming: () => {
    const state = get();
    const id = state.streamingMessageId;
    if (!id) return;
    set({
      streamingMessageId: null,
      stoppedMessageIds: {
        ...state.stoppedMessageIds,
        [id]: true,
      },
    });
  },

  rejectMessage: (messageId, reason) =>
    set((state) => ({
      messages: state.messages.map((m) =>
        m.id === messageId ? { ...m, rejectedReason: reason } : m
      ),
    })),

  restoreMessage: (messageId) =>
    set((state) => ({
      messages: state.messages.map((m) =>
        m.id === messageId ? { ...m, rejectedReason: undefined } : m
      ),
    })),

  redirectMessage: (messageId) => {
    const state = get();
    const target = state.messages.find((m) => m.id === messageId);
    const redirected = buildRedirectMessage(
      state.mode,
      target?.scenarioId ?? state.activeScenarioId
    );
    set({
      messages: [
        ...state.messages,
        { ...redirected, chatboxMode: target?.chatboxMode ?? state.mode },
      ],
      streamingMessageId: redirected.id,
    });
  },

  requestEditQuestionForMessage: (messageId) => {
    const state = get();
    const idx = state.messages.findIndex((m) => m.id === messageId);
    let userText = SCENARIO_1.prompt;
    for (let i = (idx >= 0 ? idx : state.messages.length) - 1; i >= 0; i--) {
      if (state.messages[i].role === 'user') {
        userText = state.messages[i].segments.map((s) => s.text).join('');
        break;
      }
    }
    set({ editDraftRequest: userText });
  },

  clearEditDraftRequest: () => set({ editDraftRequest: null }),

  openShortlistApprovalModal: () =>
    set({
      pendingApproval: {
        id: SCENARIO_3.shortlistAction.id,
        title: SCENARIO_3.shortlistAction.title,
        summary: SCENARIO_3.shortlistAction.summary,
        recipient: SCENARIO_3.shortlistAction.recipient,
        subject: SCENARIO_3.shortlistAction.subject,
        draftBody: SCENARIO_3.shortlistAction.draftBody,
      },
    }),

  approvePendingAction: (editedBody) => {
    const state = get();
    const pending = state.pendingApproval;
    if (!pending) return;

    const confirmationMsg: ChatMessageRecord = {
      id: makeId('msg-approved'),
      role: 'assistant',
      mode: state.mode,
      chatboxMode: state.mode,
      scenarioId: SCENARIO_3.id,
      segments: [
        {
          text: `Approved by you: "${pending.subject}" to ${pending.recipient} is queued for sending (demo simulation — no real email was sent).`,
        },
      ],
      whyText: `Draft length: ${editedBody.trim().length} characters. Consequential send gated by your explicit approval.`,
      createdAt: Date.now(),
    };

    set({
      pendingApproval: null,
      messages: [...state.messages, confirmationMsg],
      toast: {
        id: makeId('toast'),
        message: 'Shortlist email approved (demo simulation).',
        canUndo: false,
      },
    });
  },

  cancelPendingAction: () => {
    const state = get();
    const cancelledMsg: ChatMessageRecord = {
      id: makeId('msg-cancelled'),
      role: 'assistant',
      mode: state.mode,
      chatboxMode: state.mode,
      scenarioId: SCENARIO_3.id,
      segments: [
        {
          text: 'Action cancelled by you — no shortlist email was drafted or sent.',
        },
      ],
      createdAt: Date.now(),
    };
    set({
      pendingApproval: null,
      messages: [...state.messages, cancelledMsg],
    });
  },

  setMemoryEnabled: (memoryEnabled) => set({ memoryEnabled }),

  addMemoryItem: (label) => {
    const trimmed = label.trim();
    if (!trimmed) return;
    set((state) => ({
      memoryItems: [...state.memoryItems, { id: makeId('mem'), label: trimmed }],
    }));
  },

  updateMemoryItem: (id, label) => {
    const trimmed = label.trim();
    if (!trimmed) return;
    set((state) => ({
      memoryItems: state.memoryItems.map((item) =>
        item.id === id ? { ...item, label: trimmed } : item
      ),
    }));
  },

  deleteMemoryItem: (id) =>
    set((state) => ({
      memoryItems: state.memoryItems.filter((item) => item.id !== id),
    })),

  eraseAllMemory: () =>
    set({
      memoryItems: [],
      memoryEnabled: false,
    }),

  removeUsedMemoryFromMessage: (messageId, memoryLabel) =>
    set((state) => ({
      messages: state.messages.map((msg) => {
        if (msg.id !== messageId || !msg.usedMemory) return msg;
        const filtered = msg.usedMemory.filter((item) => item !== memoryLabel);
        return {
          ...msg,
          usedMemory: filtered.length > 0 ? filtered : undefined,
        };
      }),
    })),

  startGuidedDemo: () => set({ guidedDemoStep: 0 }),
  setGuidedDemoStep: (guidedDemoStep) => set({ guidedDemoStep }),

  initScenario1IfEmpty: () => {
    const state = get();
    if (state.messages.length > 0) return;
    const seeded = buildScenario1Seed(
      state.mode,
      state.intensity,
      state.memoryEnabled,
      state.memoryItems
    );
    set({
      activeScenarioId: SCENARIO_1.id,
      messages: seeded.messages,
      claims: seeded.claims,
      streamingMessageId: null,
    });
  },

  loadScenario1: () => {
    const state = get();
    const seeded = buildScenario1Seed(
      state.mode,
      state.intensity,
      state.memoryEnabled,
      state.memoryItems
    );
    set({
      activeScenarioId: SCENARIO_1.id,
      messages: seeded.messages,
      claims: seeded.claims,
      selectedClaimId: null,
      lastFlagUndo: null,
      streamingMessageId: null,
      toast: null,
      undoStack: [],
    });
  },

  loadScenario2: () => {
    const state = get();
    const coachFirstMode: InteractionMode = 'coach';
    const seeded = buildScenario2Seed(
      coachFirstMode,
      state.intensity,
      state.memoryEnabled,
      state.memoryItems
    );
    set({
      mode: coachFirstMode,
      activeScenarioId: SCENARIO_2.id,
      messages: seeded.messages,
      claims: seeded.claims,
      selectedClaimId: null,
      lastFlagUndo: null,
      streamingMessageId: null,
      toast: null,
      undoStack: [],
    });
  },

  loadScenario3: () => {
    const state = get();
    const challengeFirstMode: InteractionMode = 'challenge';
    const seeded = buildScenario3Seed(
      challengeFirstMode,
      state.intensity,
      state.memoryEnabled,
      state.memoryItems
    );
    set({
      mode: challengeFirstMode,
      activeScenarioId: SCENARIO_3.id,
      messages: seeded.messages,
      claims: seeded.claims,
      selectedClaimId: null,
      lastFlagUndo: null,
      streamingMessageId: null,
      toast: null,
      undoStack: [],
    });
  },

  loadScenario4: () => {
    const state = get();
    const answerMode: InteractionMode = 'answer';
    const seeded = buildScenario4Seed(
      state.language,
      state.memoryEnabled,
      state.memoryItems
    );
    set({
      mode: answerMode,
      activeScenarioId: SCENARIO_4.id,
      messages: seeded.messages,
      claims: seeded.claims,
      selectedClaimId: null,
      lastFlagUndo: null,
      streamingMessageId: null,
      toast: null,
      undoStack: [],
    });
  },

  startNewChat: () =>
    set({
      activeScenarioId: null,
      messages: [],
      claims: {},
      selectedClaimId: null,
      lastFlagUndo: null,
      streamingMessageId: null,
      toast: null,
      undoStack: [],
    }),

  sendUserMessage: (text, attachments) => {
    const state = get();
    const trimmed = text.trim();
    if (!trimmed && (!attachments || attachments.length === 0)) return null;

    const detectedScenario = matchScenarioId(trimmed) ?? state.activeScenarioId;
    const userMsg: ChatMessageRecord = {
      id: makeId('msg-user'),
      role: 'user',
      chatboxMode: state.mode,
      scenarioId: detectedScenario ?? undefined,
      segments: [{ text: trimmed || 'Shared attachment for review.' }],
      attachments: attachments && attachments.length > 0 ? attachments : undefined,
      createdAt: Date.now(),
    };

    const reply = generateDemoReply(
      trimmed,
      state.mode,
      state.intensity,
      detectedScenario,
      { enabled: state.memoryEnabled, items: state.memoryItems },
      state.language
    );

    set({
      activeScenarioId: reply.matchedScenarioId ?? detectedScenario,
      messages: [
        ...state.messages,
        userMsg,
        { ...reply.message, chatboxMode: state.mode },
      ],
      claims: { ...state.claims, ...reply.claims },
      streamingMessageId: reply.message.id,
    });

    if (reply.openShortlistApproval) {
      get().openShortlistApprovalModal();
    }

    return reply.message.id;
  },

  selectCoachChip: (messageId, chip) =>
    set((state) => ({
      messages: state.messages.map((msg) => {
        if (msg.id !== messageId || !msg.coachData) return msg;
        const responses =
          msg.scenarioId === SCENARIO_3.id
            ? SCENARIO_3.coach.chipResponses
            : msg.scenarioId === SCENARIO_2.id
              ? SCENARIO_2.coach.chipResponses
              : SCENARIO_1.coach.chipResponses;
        const followUp =
          responses[chip] ??
          `Focused on "${chip}". Use the progressive hints below whenever you want a nudge.`;
        return {
          ...msg,
          coachData: {
            ...msg.coachData,
            selectedChip: chip,
            chipFollowUp: followUp,
            revealedHints: Math.max(1, msg.coachData.revealedHints),
          },
        };
      }),
    })),

  revealNextHint: (messageId) =>
    set((state) => ({
      messages: state.messages.map((msg) => {
        if (msg.id !== messageId || !msg.coachData) return msg;
        const nextCount = Math.min(
          msg.coachData.hints.length,
          msg.coachData.revealedHints + 1
        );
        return {
          ...msg,
          coachData: {
            ...msg.coachData,
            revealedHints: nextCount,
          },
        };
      }),
    })),

  triggerStuckExplanation: (messageId) => {
    const state = get();
    const targetMsg = state.messages.find((m) => m.id === messageId);
    const fullAnswer = buildStuckExplanationMessage(
      targetMsg?.scenarioId ?? state.activeScenarioId ?? undefined
    );

    set({
      messages: [
        ...state.messages.map((msg) =>
          msg.id === messageId && msg.coachData
            ? {
                ...msg,
                coachData: {
                  ...msg.coachData,
                  stuckResolved: true,
                },
              }
            : msg
        ),
        {
          ...fullAnswer.message,
          chatboxMode: targetMsg?.chatboxMode ?? state.mode,
        },
      ],
      claims: { ...state.claims, ...fullAnswer.claims },
      streamingMessageId: fullAnswer.message.id,
    });
  },

  resetDemo: () =>
    set({
      mode: 'answer',
      intensity: 'firm',
      activeScenarioId: null,
      messages: [],
      claims: {},
      selectedClaimId: null,
      flags: [],
      lastFlagUndo: null,
      memoryEnabled: false,
      memoryItems: INITIAL_MEMORY_ITEMS,
      allowDraftMessages: true,
      language: 'en',
      lowBandwidth: false,
      simplified: false,
      labelDensity: 'all',
      suggestionsEnabled: true,
      pendingApproval: null,
      streamingMessageId: null,
      stoppedMessageIds: {},
      editDraftRequest: null,
      guidedDemoStep: null,
      undoStack: [],
      toast: null,
    }),
}));
