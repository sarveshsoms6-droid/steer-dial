import { useEffect, useMemo, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import {
  Brain,
  ChevronDown,
  ChevronUp,
  Compass,
  Eye,
  EyeOff,
  MailCheck,
  MoreHorizontal,
  Paperclip,
  Pencil,
  RefreshCw,
  Square,
  Volume2,
  X,
} from 'lucide-react';
import { useTranslation } from '../i18n/useTranslation';
import { useAppStore } from '../store/useAppStore';
import type { ChatMessageRecord, InteractionMode } from '../types/app';
import { cn } from '../utils/cn';
import { speakAloud, stopSpeaking } from '../utils/speech';
import { TRUST_LABEL_META } from '../utils/trustLabels';
import { TrustClaim } from './TrustClaim';

const MODE_STYLE: Record<
  InteractionMode,
  { badge: string; borderVar: string; tintVar: string; textVar: string }
> = {
  answer: {
    badge: 'ANSWER',
    borderVar: 'var(--answer-border)',
    tintVar: 'var(--answer-tint)',
    textVar: 'var(--answer-text)',
  },
  coach: {
    badge: 'COACH',
    borderVar: 'var(--coach-border)',
    tintVar: 'var(--coach-tint)',
    textVar: 'var(--coach-text)',
  },
  challenge: {
    badge: 'CHALLENGE',
    borderVar: 'var(--challenge-border)',
    tintVar: 'var(--challenge-tint)',
    textVar: 'var(--challenge-text)',
  },
};

const REJECT_REASONS = ['Off-topic', 'Too vague', 'Inaccurate'] as const;

interface ChatMessageProps {
  message: ChatMessageRecord;
  shouldStream?: boolean;
}

export function ChatMessage({ message, shouldStream = false }: ChatMessageProps) {
  const {
    claims,
    lowBandwidth,
    simplified,
    streamingMessageId,
    stoppedMessageIds,
    setStreamingMessageId,
    stopStreaming,
    selectCoachChip,
    revealNextHint,
    triggerStuckExplanation,
    requestClaimRecheck,
    rejectMessage,
    restoreMessage,
    redirectMessage,
    requestEditQuestionForMessage,
    openShortlistApprovalModal,
    removeUsedMemoryFromMessage,
  } = useAppStore();

  const { locale, t } = useTranslation();
  const prefersReducedMotion = useReducedMotion();
  const [whyOpen, setWhyOpen] = useState(false);
  const [rechecked, setRechecked] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [rejectPickerOpen, setRejectPickerOpen] = useState(false);
  const [isReading, setIsReading] = useState(false);
  const cancelSpeechRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    return () => {
      cancelSpeechRef.current?.();
    };
  }, []);

  const disableStreaming = Boolean(
    prefersReducedMotion || lowBandwidth || !shouldStream
  );

  const fullPlainText = useMemo(
    () => message.segments.map((s) => s.text).join(''),
    [message.segments]
  );

  const words = useMemo(
    () => fullPlainText.trim().split(/\s+/).filter(Boolean),
    [fullPlainText]
  );
  const totalWords = words.length;

  const isStopped = Boolean(stoppedMessageIds[message.id]);
  const [visibleWords, setVisibleWords] = useState<number>(
    disableStreaming ? totalWords : 0
  );

  useEffect(() => {
    if (disableStreaming) {
      setVisibleWords(totalWords);
      return;
    }

    if (isStopped) {
      return;
    }

    setVisibleWords(0);
    setStreamingMessageId(message.id);

    let current = 0;
    const interval = window.setInterval(() => {
      if (useAppStore.getState().stoppedMessageIds[message.id]) {
        window.clearInterval(interval);
        return;
      }
      current = Math.min(totalWords, current + 1);
      setVisibleWords(current);
      if (current >= totalWords) {
        window.clearInterval(interval);
        if (useAppStore.getState().streamingMessageId === message.id) {
          setStreamingMessageId(null);
        }
      }
    }, 35);

    return () => {
      window.clearInterval(interval);
    };
  }, [
    disableStreaming,
    isStopped,
    totalWords,
    message.id,
    setStreamingMessageId,
  ]);

  useEffect(() => {
    if (disableStreaming && streamingMessageId === message.id) {
      setStreamingMessageId(null);
    }
  }, [disableStreaming, streamingMessageId, message.id, setStreamingMessageId]);

  const isCurrentlyStreaming = !isStopped && visibleWords < totalWords;

  if (message.role === 'user') {
    return (
      <div className="flex justify-end">
        <div className="max-w-[88%] sm:max-w-[78%] rounded-2xl rounded-br-sm border border-[var(--border-default)] bg-[var(--bg-subtle)] px-4 py-3 space-y-2">
          <p className="text-[15px] text-[var(--text-primary)] m-0 leading-relaxed whitespace-pre-wrap">
            {fullPlainText}
          </p>
          {message.attachments && message.attachments.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {message.attachments.map((att) => (
                <span
                  key={att.id}
                  className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-surface border border-[var(--border-default)] text-[var(--text-secondary)]"
                >
                  <Paperclip className="w-3 h-3" aria-hidden="true" />
                  <span>{att.name}</span>
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  const msgMode: InteractionMode = message.mode ?? 'answer';
  const modeStyle = MODE_STYLE[msgMode];

  // Rejected / hidden state
  if (message.rejectedReason) {
    return (
      <div className="flex justify-start">
        <div
          role="status"
          className="w-full max-w-[94%] sm:max-w-[88%] rounded-xl border border-[var(--border-default)] bg-[var(--bg-elevated)] px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs"
        >
          <div className="flex items-center gap-2 text-[var(--text-secondary)]">
            <EyeOff className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>
              Answer hidden · Reason:{' '}
              <strong className="text-[var(--text-primary)]">
                {message.rejectedReason}
              </strong>
            </span>
          </div>
          <button
            type="button"
            onClick={() => restoreMessage(message.id)}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[var(--border-default)] bg-surface text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] transition-colors"
          >
            <Eye className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Show anyway</span>
          </button>
        </div>
      </div>
    );
  }

  let claimCounter = 0;

  return (
    <div className="flex justify-start">
      <article
        aria-label={`${modeStyle.badge} assistant reply`}
        className="w-full max-w-full sm:max-w-[94%] rounded-2xl rounded-bl-sm border-2 bg-surface px-4 sm:px-5 py-4 shadow-sm space-y-3"
        style={{ borderColor: modeStyle.borderVar }}
      >
        {/* Header Badge Row + Human Authority Actions Menu */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className="inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-bold tracking-wide border"
              style={{
                backgroundColor: modeStyle.tintVar,
                color: modeStyle.textVar,
                borderColor: modeStyle.borderVar,
              }}
            >
              {modeStyle.badge}
            </span>

            {message.challengeData && (
              <span className="text-xs font-semibold text-[var(--challenge-text)] capitalize">
                Intensity: {message.challengeData.intensity}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5 relative">
            {!isCurrentlyStreaming && (
              <button
                type="button"
                onClick={() => {
                  if (isReading) {
                    cancelSpeechRef.current?.();
                    stopSpeaking();
                    setIsReading(false);
                    return;
                  }
                  const labelNotes = message.segments
                    .filter((s) => s.claimId && claims[s.claimId])
                    .map((s) => {
                      const c = claims[s.claimId!];
                      return `${TRUST_LABEL_META[c.label].labelText}: ${s.text}`;
                    })
                    .join('. ');
                  const spokenBody = simplified
                    ? message.simplifiedText ?? fullPlainText
                    : fullPlainText;
                  const textToSpeak = labelNotes
                    ? `${spokenBody}. ${labelNotes}`
                    : spokenBody;
                  setIsReading(true);
                  cancelSpeechRef.current = speakAloud(
                    textToSpeak,
                    locale,
                    () => setIsReading(false)
                  );
                }}
                aria-label={isReading ? t.chat.stopReading : t.chat.readAloud}
                className={cn(
                  'inline-flex items-center gap-1 px-2 py-1 rounded-lg border text-xs font-medium transition-colors',
                  isReading
                    ? 'bg-[var(--alert-tint)] border-[var(--color-alert)] text-[var(--alert-text)]'
                    : 'border-[var(--border-default)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                )}
              >
                {isReading ? (
                  <>
                    <Square className="w-3 h-3 fill-current" aria-hidden="true" />
                    <span>{t.chat.stopReading}</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span className="hidden sm:inline">{t.chat.readAloud}</span>
                  </>
                )}
              </button>
            )}

            {isCurrentlyStreaming ? (
              <button
                type="button"
                onClick={stopStreaming}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-xs font-semibold transition-colors"
                style={{
                  backgroundColor: 'var(--alert-tint)',
                  borderColor: 'var(--color-alert)',
                  color: 'var(--alert-text)',
                }}
              >
                <Square className="w-3 h-3 fill-current" aria-hidden="true" />
                <span>{t.chat.stop}</span>
              </button>
            ) : (
              <button
                type="button"
                aria-haspopup="menu"
                aria-expanded={menuOpen}
                aria-label="Message authority actions"
                onClick={() => {
                  setMenuOpen((prev) => !prev);
                  setRejectPickerOpen(false);
                }}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-[var(--border-default)] bg-[var(--bg-elevated)] text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] transition-colors"
              >
                <MoreHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="sr-only sm:not-sr-only">Actions</span>
              </button>
            )}

            {menuOpen && (
              <div
                role="menu"
                aria-label="Correct, reject, or redirect reply"
                className="absolute right-0 top-full mt-1 z-30 w-60 rounded-xl border border-[var(--border-default)] bg-surface shadow-lg p-1.5 space-y-1"
              >
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    requestEditQuestionForMessage(message.id);
                  }}
                  className="w-full text-left flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]"
                >
                  <Pencil className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Edit my question</span>
                </button>

                <button
                  type="button"
                  role="menuitem"
                  onClick={() => setRejectPickerOpen((prev) => !prev)}
                  className="w-full text-left flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-[var(--alert-text)] hover:bg-[var(--alert-tint)]"
                >
                  <EyeOff className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Reject this answer</span>
                </button>

                {rejectPickerOpen && (
                  <div className="px-2 pb-1.5 flex flex-wrap gap-1.5">
                    {REJECT_REASONS.map((reason) => (
                      <button
                        key={reason}
                        type="button"
                        onClick={() => {
                          setMenuOpen(false);
                          setRejectPickerOpen(false);
                          rejectMessage(message.id, reason);
                        }}
                        className="px-2 py-1 rounded-md border border-[var(--border-default)] bg-[var(--bg-elevated)] text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
                      >
                        {reason}
                      </button>
                    ))}
                  </div>
                )}

                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    redirectMessage(message.id);
                  }}
                  className="w-full text-left flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]"
                >
                  <Compass className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Redirect (Try a different approach)</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Used Memory Chips (opt-in contextual memory) */}
        {message.usedMemory && message.usedMemory.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {message.usedMemory.map((memLabel) => (
              <span
                key={memLabel}
                className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border border-[var(--border-default)] bg-[var(--bg-elevated)] text-[var(--text-secondary)]"
              >
                <Brain className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Used memory: {memLabel}</span>
                <button
                  type="button"
                  onClick={() => removeUsedMemoryFromMessage(message.id, memLabel)}
                  aria-label={`Remove used memory ${memLabel}`}
                  className="text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                >
                  <X className="w-3 h-3" aria-hidden="true" />
                </button>
              </span>
            ))}
          </div>
        )}

        {/* Partial / Streaming vs Completed Body */}
        {isCurrentlyStreaming || isStopped ? (
          <div className="space-y-2">
            <p className="text-[15px] text-[var(--text-primary)] m-0 leading-relaxed">
              {words.slice(0, Math.max(1, visibleWords)).join(' ')}
              {isCurrentlyStreaming && (
                <span
                  className="inline-block w-1.5 h-4 ml-1 align-middle bg-[var(--mode-accent)] animate-pulse"
                  aria-hidden="true"
                />
              )}
            </p>
            {isStopped && (
              <p className="text-xs font-semibold text-[var(--alert-text)] m-0">
                Stopped by you — partial response kept.
              </p>
            )}
          </div>
        ) : (
          <>
            {/* ANSWER / PLAIN TEXT BODY (also used for confirmation & redirect notices in any mode) */}
            {(msgMode === 'answer' ||
              (msgMode === 'coach' && !message.coachData) ||
              (msgMode === 'challenge' && !message.challengeData)) && (
              <div className="space-y-3">
                {simplified && (
                  <div className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-semibold bg-[var(--coach-tint)] text-[var(--coach-text)] border border-[var(--coach-border)]">
                    {t.chat.simplifiedBadge}
                  </div>
                )}

                {simplified && message.simplifiedText ? (
                  <p className="text-[15px] text-[var(--text-primary)] m-0 leading-relaxed">
                    {message.simplifiedText}
                  </p>
                ) : (
                  <p className="text-[15px] text-[var(--text-primary)] m-0 leading-relaxed">
                    {simplified && fullPlainText.length > 160
                      ? `${fullPlainText.slice(0, 155).trim()}…`
                      : message.segments.map((seg, idx) => {
                          const claim = seg.claimId ? claims[seg.claimId] : undefined;
                          if (!claim) {
                            return <span key={idx}>{seg.text}</span>;
                          }
                          claimCounter += 1;
                          return (
                            <TrustClaim
                              key={seg.claimId ?? idx}
                              text={seg.text}
                              claim={claim}
                              claimNumber={claimCounter}
                            />
                          );
                        })}
                  </p>
                )}

                {message.recheckClaimId && (
                  <div className="pt-1">
                    <button
                      type="button"
                      disabled={rechecked}
                      onClick={() => {
                        if (!message.recheckClaimId) return;
                        requestClaimRecheck(message.recheckClaimId);
                        setRechecked(true);
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--border-default)] bg-[var(--bg-elevated)] text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] disabled:opacity-55 disabled:cursor-not-allowed transition-colors"
                    >
                      <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>
                        {rechecked ? 'Re-check posted below' : 'Re-check this claim'}
                      </span>
                    </button>
                  </div>
                )}

                {message.whyText && (
                  <div className="pt-1 border-t border-[var(--border-default)]">
                    <button
                      type="button"
                      aria-expanded={whyOpen}
                      onClick={() => setWhyOpen((prev) => !prev)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--answer-text)] hover:underline underline-offset-4"
                    >
                      <span>Why</span>
                      {whyOpen ? (
                        <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                      ) : (
                        <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                    </button>
                    {whyOpen && (
                      <p className="mt-2 text-[15px] text-[var(--text-secondary)] m-0 leading-relaxed bg-[var(--bg-elevated)] p-2.5 rounded-lg border border-[var(--border-default)]">
                        {message.whyText}
                      </p>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* COACH MODE BODY */}
            {msgMode === 'coach' && message.coachData && (
              <div className="space-y-3">
                <p className="text-[15px] font-medium text-[var(--text-primary)] m-0 leading-relaxed">
                  {message.coachData.guidingQuestion}
                </p>

                <div
                  className="flex flex-wrap gap-2"
                  role="group"
                  aria-label="Quick reply options"
                >
                  {message.coachData.chips.map((chip) => {
                    const selected = message.coachData?.selectedChip === chip;
                    return (
                      <button
                        key={chip}
                        type="button"
                        onClick={() => selectCoachChip(message.id, chip)}
                        className={cn(
                          'px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors',
                          selected
                            ? 'bg-[var(--color-coach)] text-[var(--coach-on-fill)] border-[var(--color-coach)]'
                            : 'bg-[var(--coach-tint)] text-[var(--coach-text)] border-[var(--coach-border)] hover:bg-surface'
                        )}
                      >
                        {chip}
                      </button>
                    );
                  })}
                </div>

                {message.coachData.chipFollowUp && (
                  <p className="text-[15px] text-[var(--text-primary)] bg-[var(--bg-elevated)] border border-[var(--border-default)] rounded-lg p-3 m-0 leading-relaxed">
                    {message.coachData.chipFollowUp}
                  </p>
                )}

                {message.coachData.revealedHints > 0 && (
                  <div className="space-y-2">
                    {message.coachData.hints
                      .slice(0, message.coachData.revealedHints)
                      .map((hint, i) => (
                        <div
                          key={i}
                          className="rounded-lg border border-[var(--coach-border)] bg-[var(--coach-tint)] px-3 py-2 text-[15px] text-[var(--text-primary)]"
                        >
                          {hint}
                        </div>
                      ))}
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[var(--border-default)]">
                  <button
                    type="button"
                    disabled={
                      message.coachData.revealedHints >=
                      message.coachData.hints.length
                    }
                    onClick={() => revealNextHint(message.id)}
                    className="px-3 py-1.5 rounded-lg border border-[var(--border-default)] bg-[var(--bg-elevated)] text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    {message.coachData.revealedHints >=
                    message.coachData.hints.length
                      ? `All ${message.coachData.hints.length} hints shown`
                      : `Show Hint ${message.coachData.revealedHints + 1} of ${message.coachData.hints.length}`}
                  </button>

                  <button
                    type="button"
                    disabled={Boolean(message.coachData.stuckResolved)}
                    onClick={() => triggerStuckExplanation(message.id)}
                    className="text-xs font-semibold text-[var(--coach-text)] hover:underline underline-offset-4 disabled:opacity-60 disabled:no-underline"
                  >
                    {message.coachData.stuckResolved
                      ? 'Full explanation added below'
                      : "I'm stuck, explain fully"}
                  </button>
                </div>
              </div>
            )}

            {/* CHALLENGE MODE BODY */}
            {msgMode === 'challenge' && message.challengeData && (
              <div className="space-y-3">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wide text-[var(--challenge-text)] mb-1.5">
                    Assumptions I notice
                  </p>
                  <ul className="list-disc pl-5 m-0 space-y-1 text-[15px] text-[var(--text-primary)]">
                    {message.challengeData.assumptions.map((item, i) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ul>
                </div>

                <div>
                  <p className="text-xs font-bold uppercase tracking-wide text-[var(--challenge-text)] mb-1">
                    Counter-argument
                  </p>
                  <p className="text-[15px] text-[var(--text-primary)] m-0 leading-relaxed">
                    {message.challengeData.counterArgument}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-bold uppercase tracking-wide text-[var(--challenge-text)] mb-1">
                    What would change my mind
                  </p>
                  <p className="text-[15px] text-[var(--text-secondary)] m-0 leading-relaxed">
                    {message.challengeData.changeMind}
                  </p>
                </div>

                <div className="pt-2 border-t border-[var(--border-default)]">
                  <p className="text-[15px] font-medium text-[var(--text-primary)] m-0">
                    {message.challengeData.closingQuestion}
                  </p>
                </div>
              </div>
            )}

            {/* Consequential Action Gate (ONLY on Scenario 3 shortlist email) */}
            {message.consequentialAction && (
              <div className="pt-2 border-t border-[var(--border-default)] flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs text-[var(--text-secondary)]">
                  Requires your explicit approval before sending:
                </span>
                <button
                  type="button"
                  onClick={openShortlistApprovalModal}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold shadow-sm transition-opacity hover:opacity-90"
                  style={{
                    backgroundColor: 'var(--btn-primary-bg)',
                    color: 'var(--btn-primary-text)',
                  }}
                >
                  <MailCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{message.consequentialAction.label}</span>
                </button>
              </div>
            )}

            {message.isFallbackNote && (
              <p className="text-xs text-[var(--text-secondary)] m-0 pt-1 border-t border-[var(--border-default)]">
                {message.isFallbackNote}
              </p>
            )}
          </>
        )}
      </article>
    </div>
  );
}
