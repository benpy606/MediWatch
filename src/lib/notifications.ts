export type NotificationPermissionState = NotificationPermission | 'unsupported';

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
 * Dispatches an OS notification via the active Service Worker registration.
 */
export function showMediWatchNotification(
  title: string,
  body: string,
  tag: string
): void {
  if (
    typeof window === 'undefined' ||
    !('Notification' in window) ||
    Notification.permission !== 'granted' ||
    !('serviceWorker' in navigator)
  ) {
    return;
  }

  navigator.serviceWorker.ready
    .then((reg) =>
      reg.showNotification(title, {
        body,
        icon: '/icons/icon-192.png',
        badge: '/icons/icon-192.png',
        tag,
      })
    )
    .catch(() => {
      // Non-blocking if SW is not active yet
    });
}
