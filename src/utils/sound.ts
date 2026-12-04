import { RoundOutcome } from '../types/game';

let sharedAudioContext: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') {
    return null;
  }
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;

  if (!AudioCtx) {
    return null;
  }

  if (!sharedAudioContext) {
    sharedAudioContext = new AudioCtx();
  }

  if (sharedAudioContext.state === 'suspended') {
    void sharedAudioContext.resume();
  }

  return sharedAudioContext;
}

function playTone(
  frequency: number,
  durationSeconds: number,
  startOffsetSeconds = 0,
  type: OscillatorType = 'sine',
  peakGain = 0.08
): void {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime + startOffsetSeconds;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(frequency, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(peakGain, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSeconds);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + durationSeconds + 0.02);
  } catch {
    // Audio playback is optional; ignore browser restrictions silently.
  }
}

export function playSelectSound(enabled: boolean): void {
  if (!enabled) return;
  playTone(360, 0.07, 0, 'triangle', 0.06);
}

export function playOutcomeSound(outcome: RoundOutcome, enabled: boolean): void {
  if (!enabled) return;

  if (outcome === 'win') {
    playTone(523.25, 0.11, 0, 'triangle', 0.07);
    playTone(659.25, 0.16, 0.08, 'triangle', 0.08);
  } else if (outcome === 'loss') {
    playTone(311.13, 0.12, 0, 'sine', 0.06);
    playTone(233.08, 0.18, 0.09, 'sine', 0.06);
  } else {
    playTone(415.3, 0.1, 0, 'sine', 0.05);
    playTone(415.3, 0.1, 0.1, 'sine', 0.04);
  }
}

export function playMatchVictorySound(playerWon: boolean, enabled: boolean): void {
  if (!enabled) return;

  if (playerWon) {
    playTone(523.25, 0.12, 0, 'triangle', 0.07);
    playTone(659.25, 0.12, 0.1, 'triangle', 0.07);
    playTone(783.99, 0.24, 0.2, 'triangle', 0.09);
  } else {
    playTone(293.66, 0.14, 0, 'sine', 0.06);
    playTone(246.94, 0.14, 0.12, 'sine', 0.06);
    playTone(196.0, 0.26, 0.24, 'sine', 0.07);
  }
}
