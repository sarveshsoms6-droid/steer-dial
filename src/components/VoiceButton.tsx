import { useRef, useState } from 'react';
import { Mic, MicOff, Volume2 } from 'lucide-react';
import { useTranslation } from '../i18n/useTranslation';
import { isSpeechRecognitionSupported } from '../utils/speech';
import { cn } from '../utils/cn';

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  0: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

interface VoiceButtonProps {
  onTranscript: (text: string) => void;
  onDemoVoiceInput: () => void;
  onVoiceStopCommand: () => void;
}

export function VoiceButton({
  onTranscript,
  onDemoVoiceInput,
  onVoiceStopCommand,
}: VoiceButtonProps) {
  const { locale, t } = useTranslation();
  const [isListening, setIsListening] = useState(false);
  const [panelOpen, setPanelOpen] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  const supported = isSpeechRecognitionSupported();

  const stopListening = () => {
    try {
      recognitionRef.current?.stop();
    } catch {
      // Ignore stop errors
    }
    setIsListening(false);
  };

  const handleVoiceClick = () => {
    if (isListening) {
      stopListening();
      return;
    }

    setPanelOpen(true);

    if (!supported) {
      setStatusMessage(
        'Browser speech recognition is unavailable here. Use the simulated demo voice button below.'
      );
      return;
    }

    try {
      const win = window as unknown as {
        SpeechRecognition?: new () => SpeechRecognitionLike;
        webkitSpeechRecognition?: new () => SpeechRecognitionLike;
      };
      const RecognitionCtor =
        win.SpeechRecognition ?? win.webkitSpeechRecognition;
      if (!RecognitionCtor) {
        setStatusMessage(
          'Browser speech recognition is unavailable here. Use the simulated demo voice button below.'
        );
        return;
      }

      const recognition = new RecognitionCtor();
      recognition.lang = locale;
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;

      recognition.onresult = (event) => {
        const transcript = event.results?.[0]?.[0]?.transcript?.trim() ?? '';
        setIsListening(false);
        if (!transcript) return;
        const lower = transcript.toLowerCase();
        if (lower === 'stop' || transcript === 'रोकें' || transcript === 'நிறுத்து') {
          onVoiceStopCommand();
          setStatusMessage('Voice command "stop" received — playback interrupted.');
        } else {
          onTranscript(transcript);
          setPanelOpen(false);
        }
      };

      recognition.onerror = () => {
        setIsListening(false);
        setStatusMessage(
          'Microphone permission or speech service unavailable. Use "Play demo voice input" below.'
        );
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
      setStatusMessage(`Listening in ${locale}... Say "stop" anytime to interrupt.`);
      setIsListening(true);
      recognition.start();
    } catch {
      setIsListening(false);
      setStatusMessage(
        'Could not start microphone input. Use "Play demo voice input" below.'
      );
    }
  };

  return (
    <div className="relative inline-flex flex-col">
      <button
        type="button"
        onClick={handleVoiceClick}
        aria-pressed={isListening}
        aria-label={isListening ? 'Stop voice listening' : t.chat.voice}
        title={t.chat.voice}
        className={cn(
          'inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors',
          isListening
            ? 'bg-[var(--alert-tint)] text-[var(--alert-text)] border border-[var(--color-alert)]'
            : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]'
        )}
      >
        {isListening ? (
          <MicOff className="w-4 h-4" aria-hidden="true" />
        ) : (
          <Mic className="w-4 h-4" aria-hidden="true" />
        )}
        <span className="hidden sm:inline">
          {isListening ? t.chat.stop : t.chat.voice}
        </span>
      </button>

      {panelOpen && (
        <div
          role="region"
          aria-label="Voice input controls"
          className="fixed bottom-20 left-4 right-4 z-40 sm:absolute sm:bottom-full sm:left-0 sm:right-auto sm:mb-2 sm:w-80 rounded-xl border border-[var(--border-default)] bg-surface p-3 shadow-lg space-y-2"
        >
          <p className="text-xs text-[var(--text-secondary)] m-0">
            {statusMessage ?? `Speech locale: ${locale}`}
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                stopListening();
                setPanelOpen(false);
                onDemoVoiceInput();
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--answer-border)] bg-[var(--answer-tint)] text-xs font-semibold text-[var(--answer-text)] hover:opacity-90"
            >
              <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.chat.playDemoVoice}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                stopListening();
                setPanelOpen(false);
              }}
              className="px-2.5 py-1.5 rounded-lg border border-[var(--border-default)] bg-[var(--bg-elevated)] text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
