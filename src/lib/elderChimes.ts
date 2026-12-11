'use client';

let sharedAudioContext: AudioContext | null = null;
let autoResumeBound = false;

function getAudioContextConstructor(): typeof AudioContext | null {
  if (typeof window === 'undefined') return null;
  const win = window as Window & { webkitAudioContext?: typeof AudioContext };
  return window.AudioContext ?? win.webkitAudioContext ?? null;
}

function bindAutoResume(): void {
  if (typeof window === 'undefined' || autoResumeBound) return;
  autoResumeBound = true;

  const resumeIfSuspended = () => {
    if (sharedAudioContext && sharedAudioContext.state === 'suspended') {
      void sharedAudioContext.resume().catch(() => {});
    }
  };

  window.addEventListener('pointerdown', resumeIfSuspended, { passive: true });
  window.addEventListener('keydown', resumeIfSuspended, { passive: true });
  window.addEventListener('click', resumeIfSuspended, { passive: true });
}

function hasUserActivation(): boolean {
  if (typeof navigator === 'undefined') return false;
  const nav = navigator as Navigator & {
    userActivation?: { hasBeenActive?: boolean };
  };
  if (nav.userActivation) {
    return Boolean(nav.userActivation.hasBeenActive);
  }
  return sharedAudioContext !== null && sharedAudioContext.state === 'running';
}

/**
 * Returns the shared AudioContext when permitted by user gesture (or when forced via click).
 * Automatically binds user-gesture listeners so mobile browsers never block sound.
 */
export function getOrCreateElderAudioContext(allowBeforeGesture = false): AudioContext | null {
  const AudioCtx = getAudioContextConstructor();
  if (!AudioCtx) return null;

  bindAutoResume();

  if (!sharedAudioContext) {
    if (!allowBeforeGesture && !hasUserActivation()) {
      return null;
    }
    sharedAudioContext = new AudioCtx();
  }
  if (sharedAudioContext.state === 'suspended') {
    if (!allowBeforeGesture && !hasUserActivation()) {
      return null;
    }
    void sharedAudioContext.resume().catch(() => {});
  }
  return sharedAudioContext;
}

/**
 * Explicitly unlocks and resumes the shared AudioContext on user gesture.
 */
export async function unlockElderAudio(): Promise<void> {
  const ctx = getOrCreateElderAudioContext(true);
  if (!ctx) return;
  if (ctx.state === 'suspended') {
    try {
      await ctx.resume();
    } catch {
      // Ignore browser autoplay restrictions
    }
  }
}

function scheduleTone(
  ctx: AudioContext,
  frequency: number,
  startOffsetSec: number,
  durationSec: number,
  peakGain = 0.9
): void {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = 'triangle';
  osc.frequency.setValueAtTime(frequency, ctx.currentTime + startOffsetSec);

  const t0 = ctx.currentTime + startOffsetSec;
  const tEnd = t0 + durationSec;

  // Smooth attack/release envelope to avoid speaker clicks at high gain
  gain.gain.setValueAtTime(0.001, t0);
  gain.gain.exponentialRampToValueAtTime(peakGain, t0 + 0.025);
  gain.gain.setValueAtTime(peakGain, Math.max(t0 + 0.03, tEnd - 0.04));
  gain.gain.exponentialRampToValueAtTime(0.001, tEnd);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(t0);
  osc.stop(tEnd + 0.01);
}

/**
 * Upcoming (5 mins before): Two warm, resonant low-mid pulses (440 Hz -> 523 Hz, 350ms each), repeated twice.
 */
export function playUpcomingChime(): void {
  try {
    const ctx = getOrCreateElderAudioContext();
    if (!ctx) return;

    const noteDuration = 0.35;
    const noteGap = 0.06;
    const cycleGap = 0.25;
    const cycleLength = noteDuration * 2 + noteGap + cycleGap;

    for (let rep = 0; rep < 2; rep += 1) {
      const base = rep * cycleLength;
      scheduleTone(ctx, 440, base, noteDuration, 0.9);
      scheduleTone(ctx, 523.25, base + noteDuration + noteGap, noteDuration, 0.9);
    }
  } catch {
    // Non-blocking if audio context cannot start
  }
}

/**
 * Due Now / Escalation: Urgent, unmistakable triple-chime pattern (523 Hz -> 659 Hz -> 523 Hz),
 * repeated 3 times with 250ms gaps.
 */
export function playDueAlarm(): void {
  try {
    const ctx = getOrCreateElderAudioContext();
    if (!ctx) return;

    const noteDuration = 0.24;
    const noteGap = 0.05;
    const patternGap = 0.25;
    const patternLength = noteDuration * 3 + noteGap * 2 + patternGap;

    for (let rep = 0; rep < 3; rep += 1) {
      const base = rep * patternLength;
      scheduleTone(ctx, 523.25, base, noteDuration, 0.9);
      scheduleTone(ctx, 659.25, base + noteDuration + noteGap, noteDuration, 0.9);
      scheduleTone(ctx, 523.25, base + (noteDuration + noteGap) * 2, noteDuration, 0.9);
    }
  } catch {
    // Non-blocking if audio context cannot start
  }
}

/**
 * Taken: Single deep, reassuring two-note confirmation chime (392 Hz -> 587 Hz, 300ms each).
 */
export function playTakenConfirmation(): void {
  try {
    const ctx = getOrCreateElderAudioContext();
    if (!ctx) return;

    const noteDuration = 0.3;
    const noteGap = 0.06;

    scheduleTone(ctx, 392.0, 0, noteDuration, 0.9);
    scheduleTone(ctx, 587.33, noteDuration + noteGap, noteDuration, 0.9);
  } catch {
    // Non-blocking if audio context cannot start
  }
}
