import type { MedStatus, Medication } from './mockMeds';

/**
 * Parses a medication's `scheduledTime` (e.g. "08:00 AM", "21:30") into minutes since midnight.
 */
export function parseScheduledMinutes(scheduledTime: string): number | null {
  const trimmed = scheduledTime.trim();
  const match24 = /^(\d{1,2}):(\d{2})$/.exec(trimmed);
  if (match24) {
    const h = parseInt(match24[1], 10);
    const m = parseInt(match24[2], 10);
    if (h >= 0 && h < 24 && m >= 0 && m < 60) return h * 60 + m;
    return null;
  }

  const match12 = /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i.exec(trimmed);
  if (match12) {
    let h = parseInt(match12[1], 10);
    const m = parseInt(match12[2], 10);
    const period = match12[3].toUpperCase();
    if (h === 12) h = period === 'AM' ? 0 : 12;
    else if (period === 'PM') h += 12;
    if (h >= 0 && h < 24 && m >= 0 && m < 60) return h * 60 + m;
  }

  return null;
}

/**
 * Converts a stored schedule time ("01:30 PM" or "13:30") into HTML `<input type="time">` 24h "HH:mm".
 */
export function toTimeInput24h(scheduledTime: string): string {
  const mins = parseScheduledMinutes(scheduledTime);
  if (mins === null) return '08:00';
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

/**
 * Converts a 24h "HH:mm" (or already-12h) time string into canonical "hh:mm AM/PM".
 */
export function formatTime12hFrom24h(timeStr: string): string {
  const mins = parseScheduledMinutes(timeStr);
  if (mins === null) return timeStr.trim() || '08:00 AM';
  const hours24 = Math.floor(mins / 60);
  const minutes = mins % 60;
  const period = hours24 >= 12 ? 'PM' : 'AM';
  const hours12 = hours24 % 12 === 0 ? 12 : hours24 % 12;
  return `${String(hours12).padStart(2, '0')}:${String(minutes).padStart(2, '0')} ${period}`;
}

/**
 * Returns signed minutes from `currentMinutes` to `schedMinutes` wrapped across midnight
 * into [-720, +720], so late-night doses checked after midnight stay negative (overdue).
 */
export function signedMinutesFromNow(
  schedMinutes: number,
  currentMinutes: number
): number {
  let diff = schedMinutes - currentMinutes;
  if (diff > 720) diff -= 1440;
  if (diff < -720) diff += 1440;
  return diff;
}

/**
 * Computes the live-clock medication status unless the dose is already
 * resolved for today (`TAKEN`, `MISSED`, `NOT_TAKEN`, `SNOOZED`) or
 * `demoTimeLock` is enabled.
 */
export function computeDynamicMedStatus(
  med: Medication,
  nowMs: number,
  demoTimeLock: boolean
): MedStatus {
  if (
    demoTimeLock ||
    !nowMs ||
    med.status === 'TAKEN' ||
    med.status === 'MISSED' ||
    med.status === 'NOT_TAKEN' ||
    med.status === 'SNOOZED'
  ) {
    return med.status;
  }

  const schedMinutes = parseScheduledMinutes(med.scheduledTime);
  if (schedMinutes === null) return med.status;

  const now = new Date(nowMs);
  const currentMinutes = now.getHours() * 60 + now.getMinutes();
  const minutesUntilDose = signedMinutesFromNow(schedMinutes, currentMinutes);

  if (minutesUntilDose < -15) return 'OVERDUE';
  if (minutesUntilDose <= 30) return 'DUE';
  if (minutesUntilDose <= 60) return 'UPCOMING';
  return 'LOCKED';
}

/**
 * Formats a `Date` into `hh:mm AM/PM` for demo reset scheduling.
 */
export function formatTime12h(date: Date): string {
  const hours24 = date.getHours();
  const minutes = date.getMinutes();
  const period = hours24 >= 12 ? 'PM' : 'AM';
  const hours12 = hours24 % 12 === 0 ? 12 : hours24 % 12;
  return `${String(hours12).padStart(2, '0')}:${String(minutes).padStart(2, '0')} ${period}`;
}
