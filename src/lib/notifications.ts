import {
  playDueAlarm,
  playTakenConfirmation,
  playUpcomingChime,
} from './elderChimes';
import type { Medication } from './mockMeds';

export type NotificationPermissionState = NotificationPermission | 'unsupported';
export type MediWatchAlertType = 'UPCOMING_5M' | 'DUE' | 'TAKEN' | 'MISSED';

type ExtendedNotificationOptions = NotificationOptions & {
  vibrate?: number[];
  renotify?: boolean;
};

/**
 * Returns the current browser Notification permission state, or 'unsupported'.
 */
export function getNotificationPermission(): NotificationPermissionState {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  return Notification.permission;
}

/**
 * Requests OS notification permission from the user.
 */
export async function requestNotificationPermission(): Promise<NotificationPermissionState> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  try {
    return await Notification.requestPermission();
  } catch {
    return Notification.permission;
  }
}

/**
 * Dispatches an OS notification via the active Service Worker registration,
 * falling back to `new Notification(...)` when Service Worker is unavailable.
 */
export function showMediWatchNotification(
  title: string,
  body: string,
  tag: string
): void {
  if (
    typeof window === 'undefined' ||
    !('Notification' in window) ||
    Notification.permission !== 'granted'
  ) {
    return;
  }

  const options: ExtendedNotificationOptions = {
    body,
    icon: '/icons/icon-192.png',
    badge: '/icons/icon-192.png',
    tag,
    vibrate: [300, 150, 300, 150, 400],
    renotify: true,
  };

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.ready
      .then((reg) => reg.showNotification(title, options))
      .catch(() => {
        try {
          new Notification(title, options);
        } catch {
          // Non-blocking if Notification constructor is disallowed
        }
      });
    return;
  }

  try {
    new Notification(title, options);
  } catch {
    // Non-blocking if Notification constructor is disallowed
  }
}

/**
 * Plays the elder-accessible Web Audio chime for the given medication state (when `playSound` is true)
 * and dispatches the matching Service Worker OS notification.
 */
export function notifyAndChime(
  type: MediWatchAlertType,
  med: Medication,
  patientName?: string,
  options?: { playSound?: boolean }
): void {
  const playSound = options?.playSound ?? true;
  const displayName = patientName?.trim() || 'Ali';
  const currentTime = new Date().toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });

  let title = '';
  let body = '';

  switch (type) {
    case 'UPCOMING_5M':
      if (playSound) playUpcomingChime();
      title = '⏰ Medicine in 5 Minutes';
      body = `Get ready for ${med.name} (${med.dosage}) at ${med.scheduledTime} • ${med.timingNote}.`;
      break;
    case 'DUE':
      if (playSound) playDueAlarm();
      title = '🔔 Time to Take Medicine Now';
      body = `Please take ${med.name} (${med.dosage}) now • ${med.timingNote}.`;
      break;
    case 'TAKEN':
      if (playSound) playTakenConfirmation();
      title = '✅ Medicine Taken';
      body = `${displayName} took ${med.name} (${med.dosage}) at ${currentTime}. Caregiver synced.`;
      break;
    case 'MISSED':
      if (playSound) playDueAlarm();
      title = '🚨 Dose Not Taken — Escalation';
      body = `${displayName} missed ${med.name} (${med.dosage}) scheduled for ${med.scheduledTime}. Caregiver alerted.`;
      break;
  }

  showMediWatchNotification(title, body, `${type}-${med.id}`);
}
