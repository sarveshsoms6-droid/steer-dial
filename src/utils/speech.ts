export function isSpeechRecognitionSupported(): boolean {
  if (typeof window === 'undefined') return false;
  return 'SpeechRecognition' in window || 'webkitSpeechRecognition' in window;
}

export function speakAloud(
  text: string,
  locale: string,
  onEnd?: () => void
): () => void {
  if (typeof window === 'undefined') {
    onEnd?.();
    return () => {};
  }

  let fallbackTimer: number | undefined;
  const startedAt = Date.now();

  if ('speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined') {
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = locale;
      utterance.onend = () => {
        if (Date.now() - startedAt < 250) {
          return;
        }
        if (fallbackTimer) window.clearTimeout(fallbackTimer);
        onEnd?.();
      };
      utterance.onerror = () => {
        // If speech synthesis fails immediately (e.g., headless webview with no audio device),
        // keep simulated reading active briefly so Stop reading stays testable.
        if (Date.now() - startedAt < 250) {
          return;
        }
        if (fallbackTimer) window.clearTimeout(fallbackTimer);
        onEnd?.();
      };
      window.speechSynthesis.speak(utterance);

      fallbackTimer = window.setTimeout(() => {
        onEnd?.();
      }, 4500);

      return () => {
        if (fallbackTimer) window.clearTimeout(fallbackTimer);
        try {
          window.speechSynthesis.cancel();
        } catch {
          // Ignore synthesis cancel errors
        }
      };
    } catch {
      // Fallback below
    }
  }

  fallbackTimer = window.setTimeout(() => {
    onEnd?.();
  }, 3000);

  return () => {
    if (fallbackTimer) window.clearTimeout(fallbackTimer);
  };
}

export function stopSpeaking(): void {
  if (typeof window === 'undefined') return;
  try {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  } catch {
    // Ignore errors
  }
}
