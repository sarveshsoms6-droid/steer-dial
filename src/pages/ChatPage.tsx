import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowDown,
  ArrowUp,
  Compass,
  FileText,
  ImagePlus,
  Info,
  MessageSquarePlus,
  Paperclip,
  Scale,
  Send,
  Square,
  X,
  Zap,
} from 'lucide-react';
import { detectModeSuggestion } from '../ai/demoEngine';
import { ApprovalModal } from '../components/ApprovalModal';
import { ChatMessage } from '../components/ChatMessage';
import { Dial } from '../components/Dial';
import { Inspector } from '../components/Inspector';
import { ModeSuggestion } from '../components/ModeSuggestion';
import { ModeToast } from '../components/ModeToast';
import { VoiceButton } from '../components/VoiceButton';
import {
  SCENARIOS_LIST,
  SCENARIO_1,
  SCENARIO_2,
  SCENARIO_3,
  SCENARIO_4,
} from '../data/scenarios';
import { useTranslation } from '../i18n/useTranslation';
import { useAppStore } from '../store/useAppStore';
import type { AttachmentChip, InteractionMode, LanguageCode } from '../types/app';
import { cn } from '../utils/cn';
import { stopSpeaking } from '../utils/speech';

const QUICK_LANG_OPTIONS: Array<{ code: LanguageCode; short: string }> = [
  { code: 'en', short: 'EN' },
  { code: 'hi', short: 'हिन्दी' },
  { code: 'ta', short: 'தமிழ்' },
];

export function ChatPage() {
  const {
    mode,
    messages,
    activeScenarioId,
    suggestionsEnabled,
    selectedClaimId,
    labelDensity,
    streamingMessageId,
    editDraftRequest,
    lowBandwidth,
    simplified,
    language,
    loadScenario1,
    loadScenario2,
    loadScenario3,
    loadScenario4,
    startNewChat,
    sendUserMessage,
    switchModeWithToast,
    stopStreaming,
    clearEditDraftRequest,
    setLanguage,
    setLowBandwidth,
    setSimplified,
  } = useAppStore();

  const { t } = useTranslation();

  const [draft, setDraft] = useState('');
  const [attachments, setAttachments] = useState<AttachmentChip[]>([]);
  const [dismissedRules, setDismissedRules] = useState<string[]>([]);
  const initialMessageIdsRef = useRef<Set<string> | null>(null);
  const prevMessageCountRef = useRef<number>(0);
  const messagesContainerRef = useRef<HTMLDivElement | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    if (editDraftRequest !== null) {
      setDraft(editDraftRequest);
      clearEditDraftRequest();
      textareaRef.current?.focus();
    }
  }, [editDraftRequest, clearEditDraftRequest]);

  if (initialMessageIdsRef.current === null && messages.length > 0) {
    initialMessageIdsRef.current = new Set(messages.map((m) => m.id));
  }

  const visibleMessages = useMemo(
    () =>
      messages.filter(
        (m) => (m.chatboxMode ?? m.mode ?? 'answer') === mode
      ),
    [messages, mode]
  );

  const chatboxCounts = useMemo(() => {
    const counts: Record<InteractionMode, number> = {
      answer: 0,
      coach: 0,
      challenge: 0,
    };
    for (const msg of messages) {
      const box: InteractionMode = msg.chatboxMode ?? msg.mode ?? 'answer';
      counts[box] += 1;
    }
    return counts;
  }, [messages]);

  useEffect(() => {
    const prevCount = prevMessageCountRef.current;
    prevMessageCountRef.current = visibleMessages.length;
    if (prevCount > 0 && visibleMessages.length > prevCount) {
      const container = messagesContainerRef.current;
      if (container) {
        container.scrollTo({
          top: container.scrollHeight,
          behavior: lowBandwidth ? 'auto' : 'smooth',
        });
      }
    }
  }, [visibleMessages.length, lowBandwidth]);

  const scrollChatBy = (delta: number) => {
    const container = messagesContainerRef.current;
    if (!container) return;
    container.scrollBy({
      top: delta,
      behavior: lowBandwidth ? 'auto' : 'smooth',
    });
  };

  const activeSuggestion = useMemo(() => {
    if (!suggestionsEnabled) return null;
    const result = detectModeSuggestion(draft, mode);
    if (!result) return null;
    if (
      dismissedRules.includes(
        `${result.ruleKey}:${result.suggestedMode}:${result.alreadyActive}`
      )
    ) {
      return null;
    }
    return result;
  }, [draft, mode, suggestionsEnabled, dismissedRules]);

  const handleSend = () => {
    if (!draft.trim() && attachments.length === 0) return;
    sendUserMessage(draft, attachments);
    setDraft('');
    setAttachments([]);
    setDismissedRules([]);
  };

  const handleTextareaKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      handleSend();
    }
  };

  const addMockAttachment = (kind: 'image' | 'document') => {
    const sample: AttachmentChip =
      kind === 'image'
        ? { id: 'att-img', name: 'course-brochure.png', kind: 'image' }
        : { id: 'att-doc', name: 'syllabus-notes.pdf', kind: 'document' };

    setAttachments((prev) =>
      prev.some((item) => item.id === sample.id) ? prev : [...prev, sample]
    );
  };

  const removeAttachment = (id: string) => {
    setAttachments((prev) => prev.filter((item) => item.id !== id));
  };

  const handleSelectScenario = (scenarioId: string) => {
    initialMessageIdsRef.current = new Set();
    if (scenarioId === SCENARIO_4.id) {
      loadScenario4();
    } else if (scenarioId === SCENARIO_3.id) {
      loadScenario3();
    } else if (scenarioId === SCENARIO_2.id) {
      loadScenario2();
    } else {
      loadScenario1();
    }
  };

  const handleDemoVoiceInput = () => {
    const localizedPrompt = SCENARIO_4.byLang[language]?.prompt ?? SCENARIO_4.byLang.en.prompt;
    if (mode !== 'answer') {
      switchModeWithToast('answer');
    }
    sendUserMessage(localizedPrompt);
  };

  const activeTitle =
    activeScenarioId === SCENARIO_4.id
      ? SCENARIO_4.title
      : activeScenarioId === SCENARIO_3.id
        ? SCENARIO_3.title
        : activeScenarioId === SCENARIO_2.id
          ? SCENARIO_2.title
          : activeScenarioId === SCENARIO_1.id
            ? SCENARIO_1.title
            : null;

  const modeLabels: Record<InteractionMode, string> = {
    answer: t.modes.answer,
    coach: t.modes.coach,
    challenge: t.modes.challenge,
  };

  return (
    <div className="max-w-[1420px] mx-auto w-full flex-1 px-4 sm:px-6 py-3 sm:py-4">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Left Sidebar: Scenarios & Quick Controls */}
        <aside
          aria-label="Scenarios and conversations"
          className="lg:col-span-3 rounded-2xl border border-[var(--border-default)] bg-surface p-3.5 space-y-3.5 shadow-sm lg:max-h-[calc(100vh-5.5rem)] lg:overflow-y-auto chat-scrollbar"
        >
          <div className="flex items-center justify-between gap-2">
            <h1 className="text-base font-bold text-[var(--text-primary)] m-0">
              {t.chat.scenariosHeading}
            </h1>
            <button
              type="button"
              onClick={startNewChat}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-[var(--border-default)] bg-[var(--bg-elevated)] text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] transition-colors"
            >
              <MessageSquarePlus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.chat.newChat}</span>
            </button>
          </div>

          <div className="space-y-2">
            {SCENARIOS_LIST.map((scenario) => {
              const isActive = activeScenarioId === scenario.id;
              return (
                <button
                  key={scenario.id}
                  type="button"
                  onClick={() => handleSelectScenario(scenario.id)}
                  className={cn(
                    'w-full text-left p-3 rounded-xl border transition-colors',
                    isActive
                      ? 'bg-[var(--mode-tint)] border-[var(--mode-border)]'
                      : 'bg-[var(--bg-elevated)] border-[var(--border-default)] hover:bg-[var(--bg-subtle)]'
                  )}
                >
                  <div className="text-[15px] font-semibold text-[var(--text-primary)]">
                    {scenario.title}
                  </div>
                  <div className="text-xs text-[var(--text-secondary)] mt-0.5">
                    {scenario.subtitle}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Quick Language & Inclusive Controls */}
          <div className="pt-3 border-t border-[var(--border-default)] space-y-2.5">
            <p className="text-xs font-semibold uppercase tracking-wide text-[var(--text-secondary)] m-0">
              Language &amp; Access
            </p>
            <div className="grid grid-cols-3 gap-1" role="group" aria-label="Quick language selector">
              {QUICK_LANG_OPTIONS.map((opt) => (
                <button
                  key={opt.code}
                  type="button"
                  aria-pressed={language === opt.code}
                  onClick={() => setLanguage(opt.code)}
                  className={cn(
                    'px-2 py-1.5 rounded-lg border text-xs font-semibold transition-colors',
                    language === opt.code
                      ? 'bg-[var(--bg-subtle)] border-[var(--border-strong)] text-[var(--text-primary)]'
                      : 'bg-[var(--bg-elevated)] border-[var(--border-default)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  )}
                >
                  {opt.short}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                role="switch"
                aria-checked={simplified}
                onClick={() => setSimplified(!simplified)}
                className={cn(
                  'px-2.5 py-1 rounded-lg border text-xs font-semibold transition-colors',
                  simplified
                    ? 'bg-[var(--coach-tint)] border-[var(--coach-border)] text-[var(--coach-text)]'
                    : 'bg-[var(--bg-elevated)] border-[var(--border-default)] text-[var(--text-secondary)]'
                )}
              >
                Simplified: {simplified ? 'On' : 'Off'}
              </button>

              <button
                type="button"
                role="switch"
                aria-checked={lowBandwidth}
                onClick={() => setLowBandwidth(!lowBandwidth)}
                className={cn(
                  'px-2.5 py-1 rounded-lg border text-xs font-semibold transition-colors',
                  lowBandwidth
                    ? 'bg-[var(--bg-subtle)] border-[var(--border-strong)] text-[var(--text-primary)]'
                    : 'bg-[var(--bg-elevated)] border-[var(--border-default)] text-[var(--text-secondary)]'
                )}
              >
                Low-BW: {lowBandwidth ? 'On' : 'Off'}
              </button>
            </div>
          </div>
        </aside>

        {/* Center Chat Workspace (Separate Chatbox per Mode) */}
        <section
          aria-label={`${modeLabels[mode]} chatbox`}
          className={cn(
            'rounded-2xl border-2 bg-surface shadow-sm flex flex-col min-h-[540px] lg:h-[calc(100vh-5.5rem)] transition-colors duration-fast',
            selectedClaimId ? 'lg:col-span-5' : 'lg:col-span-9'
          )}
          style={{ borderColor: 'var(--mode-border)' }}
        >
          {/* Combined Compact Chatbox Switcher & Header */}
          <div className="rounded-t-2xl px-3 sm:px-4 py-2 border-b border-[var(--border-default)] bg-[var(--bg-elevated)] space-y-2">
            <div
              role="tablist"
              aria-label="Separate mode chatboxes"
              className="grid grid-cols-3 gap-1.5"
            >
              {(
                [
                  { id: 'answer' as InteractionMode, label: t.modes.answer, icon: Zap },
                  { id: 'coach' as InteractionMode, label: t.modes.coach, icon: Compass },
                  { id: 'challenge' as InteractionMode, label: t.modes.challenge, icon: Scale },
                ] as const
              ).map((box) => {
                const Icon = box.icon;
                const active = mode === box.id;
                const count = chatboxCounts[box.id];
                return (
                  <button
                    key={box.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => switchModeWithToast(box.id)}
                    className={cn(
                      'flex items-center justify-center gap-1 sm:gap-1.5 px-1.5 sm:px-2.5 py-1.5 rounded-xl border text-xs sm:text-[14px] font-semibold transition-colors whitespace-nowrap',
                      active
                        ? 'bg-surface shadow-sm'
                        : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-surface/60'
                    )}
                    style={
                      active
                        ? {
                            borderColor: 'var(--mode-accent)',
                            color: 'var(--mode-text)',
                          }
                        : undefined
                    }
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{box.label}</span>
                    {count > 0 && (
                      <span className="hidden sm:inline text-xs opacity-80">({count})</span>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <h2 className="text-sm sm:text-base font-semibold text-[var(--text-primary)] m-0 truncate">
                  {activeTitle
                    ? `${modeLabels[mode]} Chatbox · ${activeTitle}`
                    : `${modeLabels[mode]} Chatbox`}
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <div className="inline-flex items-center gap-1" role="group" aria-label="Scroll conversation">
                  <button
                    type="button"
                    onClick={() => scrollChatBy(-240)}
                    aria-label="Scroll messages up"
                    title="Scroll up"
                    className="inline-flex items-center justify-center w-7 h-7 rounded-lg border border-[var(--border-default)] bg-surface text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] transition-colors"
                  >
                    <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollChatBy(240)}
                    aria-label="Scroll messages down"
                    title="Scroll down"
                    className="inline-flex items-center justify-center w-7 h-7 rounded-lg border border-[var(--border-default)] bg-surface text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] transition-colors"
                  >
                    <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>

                <Link
                  to="/settings"
                  className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border border-[var(--border-default)] bg-surface text-[var(--text-secondary)] hover:text-[var(--text-primary)] capitalize whitespace-nowrap"
                  title="Adjust trust label density in Settings"
                >
                  Labels: {labelDensity}
                </Link>

                <span
                  className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border whitespace-nowrap"
                  style={{
                    backgroundColor: 'var(--mode-tint)',
                    color: 'var(--mode-text)',
                    borderColor: 'var(--mode-border)',
                  }}
                >
                  <span
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: 'var(--mode-accent)' }}
                    aria-hidden="true"
                  />
                  {t.chat.activePrefix}: {modeLabels[mode]}
                </span>
              </div>
            </div>
          </div>

          {/* Quiet Trust Cue Hint */}
          {labelDensity !== 'off' && (
            <div className="px-4 py-1 border-b border-[var(--border-default)] bg-surface flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-secondary)]">
              <span>{t.chat.trustHint}</span>
              <span className="inline-flex items-center gap-1">
                <Info className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{t.chat.trustDisclaimer}</span>
              </span>
            </div>
          )}

          {/* Messages Scroll Region with visible scrollbar */}
          <div
            ref={messagesContainerRef}
            aria-live="polite"
            aria-label="Chat messages"
            tabIndex={0}
            className="flex-1 min-h-[320px] max-h-[68vh] lg:max-h-none lg:min-h-[240px] p-4 sm:p-5 pb-10 space-y-4 chat-scrollbar focus-visible:outline-2"
          >
            {visibleMessages.length === 0 ? (
              <div className="rounded-2xl border border-[var(--border-default)] bg-[var(--bg-elevated)] p-4 sm:p-5 text-center space-y-2 max-w-xl mx-auto my-1">
                <h3 className="text-lg sm:text-xl font-bold text-[var(--text-primary)] m-0">
                  {t.chat.welcomeTitle}
                </h3>
                <p className="text-[15px] text-[var(--text-secondary)] m-0 leading-relaxed">
                  {t.chat.welcomeBody}
                </p>
              </div>
            ) : (
              visibleMessages.map((msg) => {
                const isPreseeded = initialMessageIdsRef.current?.has(msg.id);
                return (
                  <ChatMessage
                    key={msg.id}
                    message={msg}
                    shouldStream={msg.role === 'assistant' && !isPreseeded}
                  />
                );
              })
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Bottom Composer Dock */}
          <div className="rounded-b-2xl border-t border-[var(--border-default)] bg-[var(--bg-elevated)] p-2.5 sm:p-3 space-y-2">
            <ModeToast />

            <ModeSuggestion
              suggestion={activeSuggestion}
              onSwitch={() => {
                if (!activeSuggestion) return;
                switchModeWithToast(activeSuggestion.suggestedMode);
                setDismissedRules((prev) => [
                  ...prev,
                  `${activeSuggestion.ruleKey}:${activeSuggestion.suggestedMode}:${activeSuggestion.alreadyActive}`,
                ]);
              }}
              onDismiss={() => {
                if (!activeSuggestion) return;
                setDismissedRules((prev) => [
                  ...prev,
                  `${activeSuggestion.ruleKey}:${activeSuggestion.suggestedMode}:${activeSuggestion.alreadyActive}`,
                ]);
              }}
            />

            {attachments.length > 0 && (
              <div className="flex flex-wrap gap-2" aria-label="Mock attachments">
                {attachments.map((att) => (
                  <span
                    key={att.id}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-surface border border-[var(--border-default)] text-[var(--text-primary)]"
                  >
                    <Paperclip className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{att.name}</span>
                    <button
                      type="button"
                      onClick={() => removeAttachment(att.id)}
                      aria-label={`Remove ${att.name}`}
                      className="text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                    >
                      <X className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </span>
                ))}
              </div>
            )}

            {/* InteractionDial beside the message box (wraps or stacks cleanly when space narrows) */}
            <div
              className={cn(
                'flex flex-col gap-2.5',
                !selectedClaimId && 'lg:flex-row lg:flex-wrap lg:items-end'
              )}
            >
              <div className="flex-1 min-w-[260px] flex flex-col gap-1.5 rounded-xl border border-[var(--border-default)] bg-surface p-2 focus-within:ring-2 focus-within:ring-[var(--focus-ring)]">
                <label htmlFor="chat-composer-input" className="sr-only">
                  Message input
                </label>
                <textarea
                  ref={textareaRef}
                  id="chat-composer-input"
                  rows={1}
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  onKeyDown={handleTextareaKeyDown}
                  placeholder={t.chat.composerPlaceholder}
                  className="w-full min-h-[40px] max-h-28 resize-y bg-transparent text-[15px] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:outline-none"
                />

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-[var(--border-default)]">
                  <div className="flex items-center gap-1">
                    <VoiceButton
                      onTranscript={(text) => sendUserMessage(text)}
                      onDemoVoiceInput={handleDemoVoiceInput}
                      onVoiceStopCommand={() => {
                        stopStreaming();
                        stopSpeaking();
                      }}
                    />

                    {!lowBandwidth && (
                      <button
                        type="button"
                        onClick={() => addMockAttachment('image')}
                        aria-label="Attach sample image"
                        title="Attach sample image"
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition-colors"
                      >
                        <ImagePlus className="w-4 h-4" aria-hidden="true" />
                        <span className="hidden sm:inline">Image</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => addMockAttachment('document')}
                      aria-label="Attach sample document"
                      title="Attach sample document"
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition-colors"
                    >
                      <FileText className="w-4 h-4" aria-hidden="true" />
                      <span className="hidden sm:inline">Document</span>
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    {streamingMessageId && (
                      <button
                        type="button"
                        onClick={stopStreaming}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors"
                        style={{
                          backgroundColor: 'var(--alert-tint)',
                          borderColor: 'var(--color-alert)',
                          color: 'var(--alert-text)',
                        }}
                      >
                        <Square className="w-3 h-3 fill-current" aria-hidden="true" />
                        <span>{t.chat.stop}</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={handleSend}
                      disabled={!draft.trim() && attachments.length === 0}
                      className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs sm:text-[14px] font-semibold transition-opacity disabled:opacity-45 disabled:cursor-not-allowed"
                      style={{
                        backgroundColor: 'var(--btn-primary-bg)',
                        color: 'var(--btn-primary-text)',
                      }}
                    >
                      <span>{t.chat.send}</span>
                      <Send className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>

              <div className="shrink-0">
                <Dial />
              </div>
            </div>
          </div>
        </section>

        <Inspector />
      </div>

      <ApprovalModal />
    </div>
  );
}
