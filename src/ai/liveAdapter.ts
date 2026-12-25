import type { ChallengeIntensity, InteractionMode } from '../types/app';

/**
 * Optional live LLM adapter kept strictly behind a feature flag (OFF by default).
 * Demo mode must remain the default for offline reliability and zero exposed secrets.
 */
export function isLiveModeEnabled(): boolean {
  return (
    import.meta.env.VITE_ENABLE_LIVE_MODE === 'true' &&
    Boolean(import.meta.env.VITE_LLM_API_KEY)
  );
}

export interface LiveAdapterRequest {
  prompt: string;
  mode: InteractionMode;
  intensity: ChallengeIntensity;
}

export async function fetchLiveReply(_request: LiveAdapterRequest): Promise<never> {
  throw new Error('Live mode is disabled in this demo build.');
}
