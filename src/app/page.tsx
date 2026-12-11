'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { CaregiverConsole, type EscalationStatus } from '@/components/CaregiverConsole';
import { CaregiverLogin } from '@/components/CaregiverLogin';
import {
  ELDER_PAIRING_STORAGE_KEY,
  ElderPairingScreen,
} from '@/components/ElderPairingScreen';
import { ElderView } from '@/components/ElderView';
import { ModeSelector } from '@/components/ModeSelector';
import { Navbar, type ActiveView, type ThemeMode } from '@/components/Navbar';
import { getSupabaseClient } from '@/lib/supabase';
import {
  fetchPatientProfileFromSupabase,
  loadPatientProfile,
  savePatientProfile,
  syncPatientProfileToSupabase,
  type PatientProfile,
} from '@/lib/patientProfile';
import {
  deleteMedicationFromSupabase,
  fetchAdherenceLogsFromSupabase,
  fetchMedicationsFromSupabase,
  insertAdherenceLogToSupabase,
  replaceMedicationsInSupabase,
  saveMedExtrasToLocalCache,
  subscribeToPatientSync,
  updateMedicationStatusInSupabase,
  upsertSingleMedicationToSupabase,
  validateElderPairing,
} from '@/lib/syncService';
import { useVoiceAssistant } from '@/hooks/useVoiceAssistant';
import { APP_I18N, translateMedFields, type LogMessageKey } from '@/lib/i18n';
import {
  computeDynamicMedStatus,
  formatTime12h,
  parseScheduledMinutes,
  signedMinutesFromNow,
} from '@/lib/medStatus';
import {
  getNotificationPermission,
  notifyAndChime,
  requestNotificationPermission,
  showMediWatchNotification,
  type MediWatchAlertType,
  type NotificationPermissionState,
} from '@/lib/notifications';
import { unlockElderAudio } from '@/lib/elderChimes';
import {
  INITIAL_LOGS,
  INITIAL_MEDICATIONS,
  type AdherenceLogEntry,
  type LanguageCode,
  type Medication,
  type MedStatus,
  type RxPreset,
} from '@/lib/mockMeds';

function formatNowTime(): string {
  return new Date().toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

function formatLockoutUntil(hoursAhead = 4): string {
  const future = new Date(Date.now() + hoursAhead * 60 * 60 * 1000);
  return future.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

interface UndoSnapshot {
  medId: string;
  medName: string;
  prevStatus: MedStatus;
  prevStock: number;
  actionType: 'taken' | 'snoozed' | 'not_taken';
}

type AppStage =
  | 'loading'
  | 'select'
  | 'elder_pairing'
  | 'caregiver_login'
  | 'elder'
  | 'caregiver';

export default function HomePage() {
  const [appStage, setAppStage] = useState<AppStage>('loading');
  const [showSplash, setShowSplash] = useState(true);
  const [splashFading, setSplashFading] = useState(false);

  useEffect(() => {
    if (appStage === 'loading') return;
    const lingerTimer = setTimeout(() => {
      setSplashFading(true);
    }, 650);
    const hideTimer = setTimeout(() => {
      setShowSplash(false);
    }, 1350);
    return () => {
      clearTimeout(lingerTimer);
      clearTimeout(hideTimer);
    };
  }, [appStage]);
  const [activeView, setActiveView] = useState<ActiveView>('elder');
  const [theme, setTheme] = useState<ThemeMode>('light');
  const [notificationPermission, setNotificationPermission] =
    useState<NotificationPermissionState>('default');

  useEffect(() => {
    const id = setTimeout(() => {
      setNotificationPermission(getNotificationPermission());
    }, 0);
    return () => clearTimeout(id);
  }, []);

  const isElderModeActive = appStage === 'elder' && activeView === 'elder';

  const handleEnableAlerts = useCallback(async () => {
    if (isElderModeActive) {
      void unlockElderAudio();
    }
    const next = await requestNotificationPermission();
    setNotificationPermission(next);
    if (next === 'granted') {
      showMediWatchNotification(
        'MediWatch Alerts Enabled',
        'You will receive reminders for due, taken, and missed doses.',
        'mediwatch-alerts-enabled'
      );
    }
  }, [isElderModeActive]);

  const testSoundIndexRef = useRef<number>(0);
  const testSoundTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [testSoundNotice, setTestSoundNotice] = useState<string | null>(null);
  const [language, setLanguage] = useState<LanguageCode>('en');
  const [medications, setMedications] = useState<Medication[]>([]);
  const [logs, setLogs] = useState<AdherenceLogEntry[]>([]);
  const [simulateMiss, setSimulateMiss] = useState(false);
  const [demoTimeLock, setDemoTimeLock] = useState(false);
  const [isOffline, setIsOffline] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [activePresetId, setActivePresetId] = useState<string | null>(null);
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [lockoutWarning, setLockoutWarning] = useState<string | null>(null);
  const [emergencySent, setEmergencySent] = useState(false);
  const [lastUndo, setLastUndo] = useState<UndoSnapshot | null>(null);
  const [syncContext, setSyncContext] = useState<{
    caregiverId: string;
    patientId: string;
    deviceId?: string;
  } | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [patientProfile, setPatientProfile] = useState<PatientProfile>(() =>
    loadPatientProfile()
  );
  const [escalationStatus, setEscalationStatus] = useState<EscalationStatus | null>(null);
  const escalatedMedsRef = useRef<Set<string>>(new Set());
  const remindedMedsRef = useRef<Set<string>>(new Set());
  const firedAlertsRef = useRef<Set<string>>(new Set());
  const [snoozeUntilMap, setSnoozeUntilMap] = useState<Record<string, number>>({});
  const [nowMs, setNowMs] = useState<number>(0);

  const handleTestSoundCycle = useCallback(async () => {
    if (activeView !== 'elder') return;
    const cycleOrder: MediWatchAlertType[] = ['UPCOMING_5M', 'DUE', 'TAKEN'];
    const idx = testSoundIndexRef.current % cycleOrder.length;
    testSoundIndexRef.current = idx + 1;
    const alertType = cycleOrder[idx];

    const s = APP_I18N[language];
    const kindLabel =
      alertType === 'UPCOMING_5M'
        ? s.status.UPCOMING
        : alertType === 'DUE'
        ? s.status.DUE
        : s.status.TAKEN;
    setTestSoundNotice(s.navbar.testSoundPlaying(kindLabel));
    if (testSoundTimerRef.current) clearTimeout(testSoundTimerRef.current);
    testSoundTimerRef.current = setTimeout(() => setTestSoundNotice(null), 3000);

    await unlockElderAudio();

    const sampleMed: Medication =
      medications.find((m) => m.status === 'DUE' || m.status === 'UPCOMING') ??
      medications[0] ??
      INITIAL_MEDICATIONS[0];

    if (sampleMed) {
      notifyAndChime(alertType, sampleMed, patientProfile.patientName, {
        playSound: true,
      });
    }

    if (getNotificationPermission() === 'default') {
      void requestNotificationPermission().then((perm) => {
        setNotificationPermission(perm);
      });
    }
  }, [activeView, language, medications, patientProfile.patientName]);

  const triggerEscalation = useCallback(
    async (payload: {
      type: 'missed_dose' | 'low_stock' | 'emergency';
      medicationName?: string;
      dosage?: string;
      scheduledTime?: string;
      stockLeft?: number;
      lowStockThreshold?: number;
      overdueMinutes?: number;
    }) => {
      try {
        const res = await fetch('/api/escalate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ...payload,
            patientId: patientProfile.patientId,
            patientName: patientProfile.patientName,
          }),
        });
        if (!res.ok) return;
        const data = (await res.json()) as Omit<EscalationStatus, 'type'>;
        setEscalationStatus({ ...data, type: payload.type });
      } catch {
        // Non-blocking in demo mode
      }
    },
    [patientProfile.patientId, patientProfile.patientName]
  );

  const audioCtxRef = useRef<AudioContext | null>(null);
  const alarmIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const alarmDelayTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const alarmStopTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const getOrCreateAudioContext = useCallback(
    (allowBeforeGesture = false): AudioContext | null => {
      if (typeof window === 'undefined') return null;
      const nav = navigator as Navigator & {
        userActivation?: { hasBeenActive?: boolean };
      };
      const gestureActive = Boolean(nav.userActivation?.hasBeenActive);
      if (!allowBeforeGesture && !gestureActive && audioCtxRef.current?.state !== 'running') {
        return null;
      }
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;
      if (!audioCtxRef.current || audioCtxRef.current.state === 'closed') {
        audioCtxRef.current = new AudioCtx();
      }
      if (audioCtxRef.current.state === 'suspended') {
        void audioCtxRef.current.resume().catch(() => {});
      }
      return audioCtxRef.current;
    },
    []
  );

  // Unlock Web Audio on the first user interaction so scheduled alarms always ring on Elder devices
  useEffect(() => {
    if (!isElderModeActive) return;
    const unlock = () => {
      getOrCreateAudioContext(true);
    };
    window.addEventListener('pointerdown', unlock, { passive: true });
    window.addEventListener('keydown', unlock, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, [isElderModeActive, getOrCreateAudioContext]);

  // Strong, urgent multi-pulse Web Audio alarm burst
  const playAlarmBurst = useCallback(() => {
    try {
      const ctx = getOrCreateAudioContext();
      if (!ctx) return;
      const playPulse = (
        freq: number,
        startOffset: number,
        duration: number
      ) => {
        const oscMain = ctx.createOscillator();
        const oscHarmonic = ctx.createOscillator();
        const gain = ctx.createGain();
        oscMain.type = 'triangle';
        oscMain.frequency.value = freq;
        oscHarmonic.type = 'sine';
        oscHarmonic.frequency.value = freq * 2;

        const t0 = ctx.currentTime + startOffset;
        gain.gain.setValueAtTime(0.001, t0);
        gain.gain.exponentialRampToValueAtTime(0.45, t0 + 0.02);
        gain.gain.setValueAtTime(0.45, t0 + Math.max(0.03, duration - 0.04));
        gain.gain.exponentialRampToValueAtTime(0.001, t0 + duration);

        oscMain.connect(gain);
        oscHarmonic.connect(gain);
        gain.connect(ctx.destination);
        oscMain.start(t0);
        oscHarmonic.start(t0);
        oscMain.stop(t0 + duration);
        oscHarmonic.stop(t0 + duration);
      };
      // 4-pulse urgent alarm cadence (G5 - B5 - D6 - D6)
      playPulse(783.99, 0, 0.18);
      playPulse(987.77, 0.22, 0.18);
      playPulse(1174.66, 0.44, 0.22);
      playPulse(1174.66, 0.72, 0.32);
    } catch {
      // Ignore audio context restrictions
    }
  }, [getOrCreateAudioContext]);

  // Simulated BLE pillbox locator beacon chime via Web Audio API
  const playLocatorChime = useCallback(() => {
    try {
      const ctx = getOrCreateAudioContext(true);
      if (!ctx) return;
      const notes = [1046.5, 1318.5, 1567.98, 1567.98]; // C6 - E6 - G6 - G6
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        const t0 = ctx.currentTime + idx * 0.16;
        gain.gain.setValueAtTime(0.001, t0);
        gain.gain.exponentialRampToValueAtTime(0.32, t0 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.22);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t0);
        osc.stop(t0 + 0.23);
      });
    } catch {
      // Ignore audio context restrictions
    }
  }, [getOrCreateAudioContext]);

  const [activeReminderBanner, setActiveReminderBanner] = useState<string | null>(
    null
  );

  const stopAlarm = useCallback(() => {
    if (alarmDelayTimeoutRef.current) {
      clearTimeout(alarmDelayTimeoutRef.current);
      alarmDelayTimeoutRef.current = null;
    }
    if (alarmIntervalRef.current) {
      clearInterval(alarmIntervalRef.current);
      alarmIntervalRef.current = null;
    }
    if (alarmStopTimeoutRef.current) {
      clearTimeout(alarmStopTimeoutRef.current);
      alarmStopTimeoutRef.current = null;
    }
    setActiveReminderBanner(null);
  }, []);

  const startAlarm = useCallback(
    (bannerText: string, delayMs = 0) => {
      stopAlarm();
      if (!isElderModeActive) return;
      setActiveReminderBanner(bannerText);
      const beginLoop = () => {
        playAlarmBurst();
        alarmIntervalRef.current = setInterval(() => {
          playAlarmBurst();
        }, 2500);
      };
      if (delayMs > 0) {
        alarmDelayTimeoutRef.current = setTimeout(beginLoop, delayMs);
      } else {
        beginLoop();
      }
      // Auto-stop after 60s if unattended
      alarmStopTimeoutRef.current = setTimeout(() => {
        stopAlarm();
      }, 60000);
    },
    [isElderModeActive, playAlarmBurst, stopAlarm]
  );

  useEffect(() => {
    if (!isElderModeActive) {
      if (alarmDelayTimeoutRef.current) {
        clearTimeout(alarmDelayTimeoutRef.current);
        alarmDelayTimeoutRef.current = null;
      }
      if (alarmIntervalRef.current) {
        clearInterval(alarmIntervalRef.current);
        alarmIntervalRef.current = null;
      }
      if (alarmStopTimeoutRef.current) {
        clearTimeout(alarmStopTimeoutRef.current);
        alarmStopTimeoutRef.current = null;
      }
    }
  }, [isElderModeActive]);

  useEffect(() => {
    return () => {
      stopAlarm();
    };
  }, [stopAlarm]);

  const voice = useVoiceAssistant(language);
  const voiceSpeakRef = useRef(voice.speak);
  const handleToggleListenRef = useRef<((med: Medication) => void) | null>(null);
  useEffect(() => {
    voiceSpeakRef.current = voice.speak;
  }, [voice.speak]);

  // 1-second device clock ticker only runs in active Elder Mode
  const hasActiveTimer = isElderModeActive;
  useEffect(() => {
    if (!hasActiveTimer) return;
    const initId = setTimeout(() => setNowMs(Date.now()), 0);
    const id = setInterval(() => setNowMs(Date.now()), 1000);
    return () => {
      clearTimeout(initId);
      clearInterval(id);
    };
  }, [hasActiveTimer]);

  // Schedule reminder, 10-minute snooze wakeup, and 15-minute overdue escalation (Elder Mode only)
  useEffect(() => {
    if (!isElderModeActive) return;
    const checkTimers = () => {
      const now = new Date();
      const nowEpoch = now.getTime();
      const nowMinutes = now.getHours() * 60 + now.getMinutes();

      const dueToWakeIds: string[] = [];
      const upcomingToDueIds: string[] = [];

      for (const med of medications) {
        // 0. Check 5-minute upcoming pre-alert window [scheduledTime - 5m, scheduledTime)
        if (
          isElderModeActive &&
          med.status !== 'TAKEN' &&
          med.status !== 'MISSED' &&
          med.status !== 'NOT_TAKEN' &&
          med.status !== 'SNOOZED'
        ) {
          const schedMinutes = parseScheduledMinutes(med.scheduledTime);
          if (schedMinutes !== null) {
            const minutesUntil = signedMinutesFromNow(schedMinutes, nowMinutes);
            if (minutesUntil > 0 && minutesUntil <= 5) {
              const upcomingKey = `UPCOMING_5M-${med.id}-${med.scheduledTime}`;
              if (!firedAlertsRef.current.has(upcomingKey)) {
                firedAlertsRef.current.add(upcomingKey);
                notifyAndChime('UPCOMING_5M', med, patientProfile.patientName);
              }
            }
          }
        }

        // 1. Check expired 10-min snooze
        if (med.status === 'SNOOZED') {
          const until = snoozeUntilMap[med.id];
          if (until && nowEpoch >= until) {
            dueToWakeIds.push(med.id);
          }
          continue;
        }

        // 2. Check UPCOMING -> DUE when scheduledTime arrives
        if (med.status === 'UPCOMING') {
          const schedMinutes = parseScheduledMinutes(med.scheduledTime);
          if (
            schedMinutes !== null &&
            signedMinutesFromNow(schedMinutes, nowMinutes) <= 0
          ) {
            upcomingToDueIds.push(med.id);
          }
          continue;
        }

        // 3. Fire due-time reminder for DUE meds that just reached scheduledTime, and 15-min overdue escalation
        if (med.status === 'DUE') {
          const schedMinutes = parseScheduledMinutes(med.scheduledTime);
          if (schedMinutes === null) continue;
          const overdueMinutes = -signedMinutesFromNow(schedMinutes, nowMinutes);

          if (
            isElderModeActive &&
            overdueMinutes >= 0 &&
            overdueMinutes <= 1 &&
            !remindedMedsRef.current.has(med.id)
          ) {
            remindedMedsRef.current.add(med.id);
            const dueKey = `DUE-${med.id}-${med.scheduledTime}`;
            if (!firedAlertsRef.current.has(dueKey)) {
              firedAlertsRef.current.add(dueKey);
              notifyAndChime('DUE', med, patientProfile.patientName);
            }
            startAlarm(`${med.name} (${med.scheduledTime}) is due now!`, 3000);
            const s = APP_I18N[language];
            const loc = translateMedFields(
              language,
              med.dosage,
              med.timingNote,
              med.pillCue.label
            );
            void voiceSpeakRef.current(
              s.elder.spokenPromptTemplate(
                med.name,
                loc.dosage,
                loc.timingNote,
                med.purpose,
                med.foodSafetyRule,
                med.scheduledTime
              ),
              language,
              () => {
                handleToggleListenRef.current?.(med);
              }
            );
          }

          if (
            !escalatedMedsRef.current.has(med.id) &&
            overdueMinutes >= 15
          ) {
            escalatedMedsRef.current.add(med.id);
            notifyAndChime('MISSED', med, patientProfile.patientName);
            void triggerEscalation({
              type: 'missed_dose',
              medicationName: med.name,
              dosage: med.dosage,
              scheduledTime: med.scheduledTime,
              overdueMinutes,
            });
            break;
          }
        }
      }

      if (dueToWakeIds.length > 0 || upcomingToDueIds.length > 0) {
        const wakeSet = new Set([...dueToWakeIds, ...upcomingToDueIds]);
        setMedications((prev) =>
          prev.map((m) => (wakeSet.has(m.id) ? { ...m, status: 'DUE' } : m))
        );

        if (dueToWakeIds.length > 0) {
          setSnoozeUntilMap((prev) => {
            const next = { ...prev };
            for (const id of dueToWakeIds) delete next[id];
            return next;
          });
        }

        if (syncContext) {
          for (const id of wakeSet) {
            void updateMedicationStatusInSupabase(
              syncContext.caregiverId,
              syncContext.patientId,
              id,
              { status: 'DUE' }
            );
          }
        }

        const firstWakeId = dueToWakeIds[0] ?? upcomingToDueIds[0];
        const wokenMed = medications.find((m) => m.id === firstWakeId);
        if (
          isElderModeActive &&
          wokenMed &&
          (!remindedMedsRef.current.has(wokenMed.id) || dueToWakeIds.includes(wokenMed.id))
        ) {
          remindedMedsRef.current.add(wokenMed.id);
          const dueKey = `DUE-${wokenMed.id}-${wokenMed.scheduledTime}`;
          if (!firedAlertsRef.current.has(dueKey)) {
            firedAlertsRef.current.add(dueKey);
            notifyAndChime('DUE', wokenMed, patientProfile.patientName);
          }
          startAlarm(`${wokenMed.name} (${wokenMed.scheduledTime}) is due now!`, 3000);
          const s = APP_I18N[language];
          const loc = translateMedFields(
            language,
            wokenMed.dosage,
            wokenMed.timingNote,
            wokenMed.pillCue.label
          );
          void voiceSpeakRef.current(
            s.elder.spokenPromptTemplate(
              wokenMed.name,
              loc.dosage,
              loc.timingNote,
              wokenMed.purpose,
              wokenMed.foodSafetyRule,
              wokenMed.scheduledTime
            ),
            language,
            () => {
              handleToggleListenRef.current?.(wokenMed);
            }
          );
        }
      }
    };

    checkTimers();
    const timer = setInterval(checkTimers, 5000);
    return () => clearInterval(timer);
  }, [
    isElderModeActive,
    medications,
    snoozeUntilMap,
    syncContext,
    language,
    patientProfile.patientName,
    triggerEscalation,
    startAlarm,
  ]);

  const handleUpdatePatientProfile = (next: PatientProfile) => {
    setPatientProfile(next);
    savePatientProfile(next);
    void syncPatientProfileToSupabase(next);
  };

  // Sync theme class & lang attribute on <html>
  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('amoled', 'dark');
    if (theme === 'amoled') {
      root.classList.add('amoled');
    } else if (theme === 'dark') {
      root.classList.add('dark');
    }
  }, [theme]);

  useEffect(() => {
    document.documentElement.lang = APP_I18N[language].bcp47;
  }, [language]);

  // Persistent "login once, never quits" session check
  useEffect(() => {
    let mounted = true;

    async function restoreSession() {
      try {
        const savedElder = localStorage.getItem(ELDER_PAIRING_STORAGE_KEY);
        if (savedElder) {
          try {
            const parsed = JSON.parse(savedElder) as {
              caregiverId?: string;
              patientId?: string;
              deviceToken?: string;
              deviceId?: string;
            };
            if (parsed.deviceToken) {
              const validation = await validateElderPairing(parsed.deviceToken);
              if (!validation.valid) {
                localStorage.removeItem(ELDER_PAIRING_STORAGE_KEY);
                if (mounted) setAppStage('select');
                return;
              }
            }
            if (parsed.caregiverId) {
              const pid = parsed.patientId || patientProfile.patientId;
              setSyncContext({
                caregiverId: parsed.caregiverId,
                patientId: pid,
                deviceId: parsed.deviceId,
              });
              const [remote, remoteMeds, remoteLogs] = await Promise.all([
                fetchPatientProfileFromSupabase(parsed.caregiverId, pid),
                fetchMedicationsFromSupabase(parsed.caregiverId, pid),
                fetchAdherenceLogsFromSupabase(parsed.caregiverId, pid),
              ]);
              if (remote && mounted) {
                setPatientProfile(remote);
                savePatientProfile(remote);
              }
              if (remoteMeds && remoteMeds.length > 0 && mounted) {
                setMedications(remoteMeds);
              }
              if (remoteLogs && remoteLogs.length > 0 && mounted) {
                setLogs(remoteLogs);
              }
            }
          } catch {
            // Ignore malformed pairing cache
          }
          if (mounted) {
            setActiveView('elder');
            setAppStage('elder');
          }
          return;
        }

        const supabase = getSupabaseClient();
        if (supabase) {
          const {
            data: { session },
          } = await Promise.race([
            supabase.auth.getSession(),
            new Promise<{ data: { session: null } }>((resolve) =>
              setTimeout(() => resolve({ data: { session: null } }), 1500)
            ),
          ]);
          if (session && mounted) {
            const caregiverId = session.user.id;
            const pid = patientProfile.patientId;
            setSyncContext({ caregiverId, patientId: pid });
            const [remoteProfile, remoteMeds, remoteLogs] = await Promise.all([
              fetchPatientProfileFromSupabase(caregiverId, pid),
              fetchMedicationsFromSupabase(caregiverId, pid),
              fetchAdherenceLogsFromSupabase(caregiverId, pid),
            ]);
            if (remoteProfile && mounted) {
              setPatientProfile(remoteProfile);
              savePatientProfile(remoteProfile);
            }
            if (remoteMeds && mounted) {
              setMedications(remoteMeds);
            }
            if (remoteLogs && mounted) {
              setLogs(remoteLogs);
            }
            setActiveView('caregiver');
            setAppStage('caregiver');
            return;
          }
        }
      } catch {
        // Fallback to mode selector if session restoration fails
      }

      if (mounted) {
        setAppStage('select');
      }
    }

    void restoreSession();
    return () => {
      mounted = false;
    };
  }, []);

  // Monitor browser online/offline state
  useEffect(() => {
    const syncNetwork = () => setIsOffline(!navigator.onLine);
    syncNetwork();
    window.addEventListener('online', syncNetwork);
    window.addEventListener('offline', syncNetwork);
    return () => {
      window.removeEventListener('online', syncNetwork);
      window.removeEventListener('offline', syncNetwork);
    };
  }, []);

  // Real-time Supabase sync + 5-second auto-refresh when paired or signed in
  useEffect(() => {
    if (!syncContext) return;
    const { caregiverId, patientId } = syncContext;

    const refreshFromSupabase = () => {
      void Promise.all([
        fetchPatientProfileFromSupabase(caregiverId, patientId),
        fetchMedicationsFromSupabase(caregiverId, patientId),
        fetchAdherenceLogsFromSupabase(caregiverId, patientId),
      ]).then(([remoteProfile, remoteMeds, remoteLogs]) => {
        if (remoteProfile) {
          setPatientProfile(remoteProfile);
          savePatientProfile(remoteProfile);
        }
        if (remoteMeds) {
          setMedications(remoteMeds);
        }
        if (remoteLogs) {
          setLogs(remoteLogs);
        }
      });
    };

    const intervalId = setInterval(refreshFromSupabase, 2000);

    const unsubscribe = subscribeToPatientSync(caregiverId, patientId, {
      deviceId: syncContext.deviceId,
      onDeviceRevoked: () => {
        localStorage.removeItem(ELDER_PAIRING_STORAGE_KEY);
        setSyncContext(null);
        setMedications([]);
        setLogs([]);
        setAppStage('select');
      },
      onProfileChange: (nextProfile) => {
        setPatientProfile(nextProfile);
        savePatientProfile(nextProfile);
      },
      onMedicationsChange: () => {
        setIsSyncing(true);
        void fetchMedicationsFromSupabase(caregiverId, patientId).then((remoteMeds) => {
          if (remoteMeds) {
            setMedications(remoteMeds);
          }
          setIsSyncing(false);
        });
      },
      onLogsChange: () => {
        void fetchAdherenceLogsFromSupabase(caregiverId, patientId).then((remoteLogs) => {
          if (remoteLogs) {
            setLogs(remoteLogs);
          }
        });
      },
    });

    return () => {
      clearInterval(intervalId);
      unsubscribe();
    };
  }, [syncContext]);

  const cycleTheme = () => {
    setTheme((prev) =>
      prev === 'amoled' ? 'dark' : prev === 'dark' ? 'light' : 'amoled'
    );
  };

  const appendLog = (
    messageKey: LogMessageKey,
    severity: AdherenceLogEntry['severity'],
    params?: Record<string, string | number>
  ) => {
    const entry: AdherenceLogEntry = {
      id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      timestamp: formatNowTime(),
      messageKey,
      params,
      severity,
    };
    setLogs((prev) => [entry, ...prev]);
    if (syncContext) {
      void insertAdherenceLogToSupabase(
        syncContext.caregiverId,
        syncContext.patientId,
        entry
      );
    }
  };

  const handleToggleSimulateMiss = () => {
    const next = !simulateMiss;
    setSimulateMiss(next);
    appendLog(next ? 'miss_on' : 'miss_off', next ? 'error' : 'info');
    if (next) {
      const target =
        medications.find((m) => m.status === 'DUE') ??
        medications.find((m) => m.status !== 'TAKEN');
      if (target) {
        notifyAndChime('MISSED', target, patientProfile.patientName, {
          playSound: false,
        });
      }
      void triggerEscalation({
        type: 'missed_dose',
        medicationName: target?.name,
        dosage: target?.dosage,
        scheduledTime: target?.scheduledTime,
        overdueMinutes: 15,
      });
    } else if (escalationStatus?.type === 'missed_dose') {
      setEscalationStatus(null);
    }
  };

  const handleReadAloud = (med: Medication) => {
    const strings = APP_I18N[language];
    setLockoutWarning(null);
    const localized = translateMedFields(
      language,
      med.dosage,
      med.timingNote,
      med.pillCue.label
    );
    const spoken = strings.elder.spokenPromptTemplate(
      med.name,
      localized.dosage,
      localized.timingNote,
      med.purpose,
      med.foodSafetyRule,
      med.scheduledTime
    );
    void voice.speak(spoken, language, () => {
      if (!voice.isListening) {
        handleToggleListen(med);
      }
    });
  };

  const handleLocateMedication = (med: Medication) => {
    const strings = APP_I18N[language];
    playLocatorChime();
    const loc =
      med.storageLocation?.trim() ||
      patientProfile.mediBoxLocation?.trim() ||
      strings.elder.whereIsItFallback;
    void voice.speak(strings.elder.spokenLocationTemplate(med.name, loc), language);
  };

  const handleStartFreeformListen = (onTranscript: (text: string) => void) => {
    voice.startListening((_result, transcript) => {
      onTranscript(transcript);
    }, { freeform: true });
  };

  const handleLockedDoseAttempt = (med: Medication) => {
    const strings = APP_I18N[language];
    setLockoutWarning(strings.elder.lockoutActiveWarning(med.lockedUntil));
    appendLog('med_lockout_blocked', 'warning', { name: med.name });
    void voice.speak(strings.elder.spokenLockoutGuard(med.name), language);
  };

  const handleToggleListen = (med: Medication) => {
    const strings = APP_I18N[language];
    setLockoutWarning(null);
    voice.startListening((result) => {
      const hasLowExplicitConfidence =
        result.confidence > 0 && result.confidence < 0.7;
      if (result.intent === 'UNKNOWN' || hasLowExplicitConfidence) {
        voice.setVoiceNotice(strings.elder.voiceNotUnderstood);
        return;
      }

      if (result.intent === 'TAKEN') {
        handleMarkTaken(med.id, true);
      } else if (result.intent === 'REMIND_LATER') {
        handleSnooze(med.id, true);
      } else if (result.intent === 'NOT_TAKEN') {
        handleMarkNotTaken(med.id, true);
      }
    });
  };

  useEffect(() => {
    handleToggleListenRef.current = handleToggleListen;
  });

  const handleMarkTaken = (medId: string, speakConfirm = false) => {
    const target = medications.find((m) => m.id === medId);
    if (!target) return;

    const nextStock = Math.max(0, target.stockLeft - 1);
    const lockedUntil = formatLockoutUntil(4);
    setLockoutWarning(null);
    stopAlarm();
    remindedMedsRef.current.delete(medId);
    firedAlertsRef.current.delete(`DUE-${target.id}-${target.scheduledTime}`);
    setSnoozeUntilMap((prev) => {
      if (!(medId in prev)) return prev;
      const next = { ...prev };
      delete next[medId];
      return next;
    });
    setLastUndo({
      medId,
      medName: target.name,
      prevStatus: target.status,
      prevStock: target.stockLeft,
      actionType: 'taken',
    });
    setMedications((prev) =>
      prev.map((m) =>
        m.id === medId
          ? { ...m, status: 'TAKEN', stockLeft: nextStock, lockedUntil }
          : m
      )
    );
    if (syncContext) {
      setIsSyncing(true);
      void updateMedicationStatusInSupabase(
        syncContext.caregiverId,
        syncContext.patientId,
        medId,
        { status: 'TAKEN', stockLeft: nextStock, lockedUntil }
      ).finally(() => setIsSyncing(false));
    }
    setSimulateMiss(false);
    voice.stopListening();
    appendLog('med_taken', 'success', { name: target.name, stock: nextStock });
    notifyAndChime('TAKEN', target, patientProfile.patientName, {
      playSound: isElderModeActive,
    });
    if (nextStock <= target.lowStockThreshold) {
      appendLog('med_low_stock_warn', 'warning', {
        name: target.name,
        stock: nextStock,
      });
      void triggerEscalation({
        type: 'low_stock',
        medicationName: target.name,
        dosage: target.dosage,
        stockLeft: nextStock,
        lowStockThreshold: target.lowStockThreshold,
      });
    }
    if (speakConfirm) {
      void voice.speak(APP_I18N[language].elder.spokenConfirmTaken(target.name), language);
    }
  };

  const handleSnooze = (medId: string, speakConfirm = false) => {
    const target = medications.find((m) => m.id === medId);
    if (!target) return;

    setLockoutWarning(null);
    stopAlarm();
    remindedMedsRef.current.delete(medId);
    firedAlertsRef.current.delete(`DUE-${target.id}-${target.scheduledTime}`);
    setSnoozeUntilMap((prev) => ({
      ...prev,
      [medId]: Date.now() + 10 * 60 * 1000,
    }));
    setNowMs(Date.now());
    setLastUndo({
      medId,
      medName: target.name,
      prevStatus: target.status,
      prevStock: target.stockLeft,
      actionType: 'snoozed',
    });
    setMedications((prev) =>
      prev.map((m) =>
        m.id === medId ? { ...m, status: 'SNOOZED', lockedUntil: undefined } : m
      )
    );
    if (syncContext) {
      setIsSyncing(true);
      void updateMedicationStatusInSupabase(
        syncContext.caregiverId,
        syncContext.patientId,
        medId,
        { status: 'SNOOZED', lockedUntil: undefined }
      ).finally(() => setIsSyncing(false));
    }
    voice.stopListening();
    appendLog('med_snoozed', 'warning', { name: target.name });
    showMediWatchNotification(
      `Will Take Later: ${target.name}`,
      `Reminder snoozed for 10 minutes (${target.dosage}).`,
      `mediwatch-snoozed-${target.id}`
    );
    if (speakConfirm) {
      void voice.speak(APP_I18N[language].elder.spokenConfirmSnooze(target.name), language);
    }
  };

  const handleMarkNotTaken = (medId: string, speakConfirm = false) => {
    const target = medications.find((m) => m.id === medId);
    if (!target) return;

    setLockoutWarning(null);
    stopAlarm();
    remindedMedsRef.current.delete(medId);
    firedAlertsRef.current.delete(`DUE-${target.id}-${target.scheduledTime}`);
    setSnoozeUntilMap((prev) => {
      if (!(medId in prev)) return prev;
      const next = { ...prev };
      delete next[medId];
      return next;
    });
    setLastUndo({
      medId,
      medName: target.name,
      prevStatus: target.status,
      prevStock: target.stockLeft,
      actionType: 'not_taken',
    });
    setMedications((prev) =>
      prev.map((m) =>
        m.id === medId ? { ...m, status: 'NOT_TAKEN', lockedUntil: undefined } : m
      )
    );
    if (syncContext) {
      setIsSyncing(true);
      void updateMedicationStatusInSupabase(
        syncContext.caregiverId,
        syncContext.patientId,
        medId,
        { status: 'NOT_TAKEN', lockedUntil: undefined }
      ).finally(() => setIsSyncing(false));
    }
    voice.stopListening();
    appendLog('med_not_taken', 'error', { name: target.name });
    notifyAndChime('MISSED', target, patientProfile.patientName, {
      playSound: isElderModeActive,
    });
    if (speakConfirm) {
      void voice.speak(
        APP_I18N[language].elder.spokenConfirmNotTaken(target.name),
        language
      );
    }
  };

  const handleUndoLastAction = () => {
    if (!lastUndo) return;
    const { medId, medName, prevStatus, prevStock } = lastUndo;
    const targetMed = medications.find((m) => m.id === medId);
    if (targetMed) {
      firedAlertsRef.current.delete(`UPCOMING_5M-${medId}-${targetMed.scheduledTime}`);
      firedAlertsRef.current.delete(`DUE-${medId}-${targetMed.scheduledTime}`);
    }
    remindedMedsRef.current.delete(medId);
    setLockoutWarning(null);
    setMedications((prev) =>
      prev.map((m) =>
        m.id === medId
          ? { ...m, status: prevStatus, stockLeft: prevStock, lockedUntil: undefined }
          : m
      )
    );
    if (syncContext) {
      setIsSyncing(true);
      void updateMedicationStatusInSupabase(
        syncContext.caregiverId,
        syncContext.patientId,
        medId,
        { status: prevStatus, stockLeft: prevStock, lockedUntil: undefined }
      ).finally(() => setIsSyncing(false));
    }
    setLastUndo(null);
    appendLog('med_undo', 'info', { name: medName });
  };

  const handleAlertFamily = () => {
    if (emergencySent) return;
    setEmergencySent(true);
    appendLog('emergency_sent', 'error');
    void triggerEscalation({ type: 'emergency' });
  };

  const handleCancelAlertFamily = () => {
    setEmergencySent(false);
    appendLog('emergency_cancelled', 'info');
  };

  const handleSelectPreset = (preset: RxPreset) => {
    setIsScanning(true);
    setUploadedFileName(null);
    setTimeout(() => {
      setActivePresetId(preset.id);
      setIsScanning(false);
    }, 350);
  };

  const handleApplyMedications = (nextMeds: Medication[], sourceLabel: string) => {
    saveMedExtrasToLocalCache(
      nextMeds,
      syncContext ? `${syncContext.caregiverId}:${syncContext.patientId}` : 'local'
    );
    setMedications(nextMeds);
    setSnoozeUntilMap({});
    setLastUndo(null);
    setEscalationStatus(null);
    escalatedMedsRef.current.clear();
    remindedMedsRef.current.clear();
    firedAlertsRef.current.clear();
    appendLog('preset_loaded', 'success', {
      label: sourceLabel,
      count: nextMeds.length,
    });
    if (syncContext) {
      setIsSyncing(true);
      void replaceMedicationsInSupabase(
        syncContext.caregiverId,
        syncContext.patientId,
        nextMeds
      ).finally(() => setIsSyncing(false));
    }
  };

  const handleFileSelected = (fileName: string) => {
    setIsScanning(true);
    setActivePresetId(null);
    setTimeout(() => {
      setUploadedFileName(fileName);
      setIsScanning(false);
      appendLog('file_staged', 'info', { fileName });
    }, 450);
  };

  const handleClearScan = () => {
    setActivePresetId(null);
    setUploadedFileName(null);
    appendLog('scan_cleared', 'info');
  };

  const handleRefillStock = (medId: string) => {
    const target = medications.find((m) => m.id === medId);
    if (!target) return;
    const nextStock = target.stockLeft + 10;
    setMedications((prev) =>
      prev.map((m) => (m.id === medId ? { ...m, stockLeft: nextStock } : m))
    );
    if (syncContext) {
      setIsSyncing(true);
      void updateMedicationStatusInSupabase(
        syncContext.caregiverId,
        syncContext.patientId,
        medId,
        { stockLeft: nextStock }
      ).finally(() => setIsSyncing(false));
    }
    appendLog('refill_added', 'success', {
      name: target.name,
      stock: nextStock,
    });
  };

  const handleResetSchedule = () => {
    const nowTimeStr = formatTime12h(new Date());
    const resetMeds = INITIAL_MEDICATIONS.map((m) =>
      m.status === 'DUE' ? { ...m, scheduledTime: nowTimeStr } : m
    );
    saveMedExtrasToLocalCache(
      resetMeds,
      syncContext ? `${syncContext.caregiverId}:${syncContext.patientId}` : 'local'
    );
    setMedications(resetMeds);
    setSnoozeUntilMap({});
    setActivePresetId(null);
    setUploadedFileName(null);
    setSimulateMiss(false);
    setEmergencySent(false);
    setEscalationStatus(null);
    escalatedMedsRef.current.clear();
    remindedMedsRef.current.clear();
    firedAlertsRef.current.clear();
    setLastUndo(null);
    setLockoutWarning(null);
    setLogs(INITIAL_LOGS);
    if (syncContext) {
      setIsSyncing(true);
      void replaceMedicationsInSupabase(
        syncContext.caregiverId,
        syncContext.patientId,
        resetMeds
      ).finally(() => setIsSyncing(false));
    }
  };

  const handleUpdateStorageLocation = (nextLocation: string) => {
    const cleaned = nextLocation.trim();
    if (!cleaned) return;

    const updatedProfile: PatientProfile = {
      ...patientProfile,
      mediBoxLocation: cleaned,
    };
    setPatientProfile(updatedProfile);
    savePatientProfile(updatedProfile);

    const updatedMeds = medications.map((m) => ({
      ...m,
      storageLocation: cleaned,
    }));
    setMedications(updatedMeds);
    saveMedExtrasToLocalCache(
      updatedMeds,
      syncContext ? `${syncContext.caregiverId}:${syncContext.patientId}` : 'local'
    );

    if (syncContext) {
      setIsSyncing(true);
      void replaceMedicationsInSupabase(
        syncContext.caregiverId,
        syncContext.patientId,
        updatedMeds
      ).finally(() => setIsSyncing(false));
    }
  };

  const handleClearSchedule = () => {
    setMedications([]);
    setSnoozeUntilMap({});
    setActivePresetId(null);
    setUploadedFileName(null);
    setLastUndo(null);
    setEscalationStatus(null);
    escalatedMedsRef.current.clear();
    remindedMedsRef.current.clear();
    firedAlertsRef.current.clear();
    appendLog('schedule_cleared', 'warning');
    if (syncContext) {
      void replaceMedicationsInSupabase(
        syncContext.caregiverId,
        syncContext.patientId,
        []
      );
    }
  };

  const splashOverlay = showSplash ? (
    <div
      aria-hidden={splashFading || appStage !== 'loading'}
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-[var(--bg-canvas)] px-4 transition-opacity duration-700 ease-out ${
        splashFading ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      <div className="relative flex items-center justify-center">
        {/* Outer pulsing halo */}
        <span
          className="absolute h-28 w-28 animate-ping rounded-full bg-[var(--primary)]/15 motion-reduce:animate-none"
          style={{ animationDuration: '2.2s' }}
          aria-hidden="true"
        />
        {/* Rotating accent ring */}
        <span
          className="absolute h-24 w-24 animate-spin rounded-full border-2 border-transparent border-t-[var(--primary)] border-r-[var(--primary)]/40 motion-reduce:animate-none"
          style={{ animationDuration: '1.4s' }}
          aria-hidden="true"
        />
        {/* MediWatch logo */}
        <img
          src="/icon-512.jpg"
          alt="MediWatch"
          className="relative h-20 w-20 rounded-2xl border border-[var(--border-subtle)] object-cover shadow-lg"
        />
      </div>

      <div className="mt-6 flex flex-col items-center gap-2 text-center">
        {appStage === 'loading' ? (
          <h1 className="text-lg font-bold tracking-tight text-[var(--text-87)]">
            MediWatch
          </h1>
        ) : (
          <p className="text-lg font-bold tracking-tight text-[var(--text-87)]">
            MediWatch
          </p>
        )}
        <div className="flex items-center gap-2 text-xs font-medium text-[var(--text-60)]">
          <span
            className="h-2 w-2 animate-pulse rounded-full bg-[var(--primary)] motion-reduce:animate-none"
            aria-hidden="true"
          />
          <span>Loading your care workspace…</span>
        </div>
      </div>
    </div>
  ) : null;

  if (appStage === 'loading') {
    return <main className="min-h-screen">{splashOverlay}</main>;
  }

  if (appStage === 'select') {
    return (
      <>
        {splashOverlay}
        <ModeSelector
          language={language}
          onChangeLanguage={setLanguage}
          onSelectElder={() => setAppStage('elder_pairing')}
          onSelectCaregiver={() => setAppStage('caregiver_login')}
        />
      </>
    );
  }

  if (appStage === 'elder_pairing') {
    return (
      <ElderPairingScreen
        onBack={() => setAppStage('select')}
        onPaired={(pairingData) => {
          const pid = pairingData.patientId || patientProfile.patientId;
          setSyncContext({
            caregiverId: pairingData.caregiverId,
            patientId: pid,
            deviceId: pairingData.deviceId,
          });
          setIsSyncing(true);
          void Promise.all([
            fetchPatientProfileFromSupabase(pairingData.caregiverId, pid),
            fetchMedicationsFromSupabase(pairingData.caregiverId, pid),
            fetchAdherenceLogsFromSupabase(pairingData.caregiverId, pid),
          ])
            .then(([remote, remoteMeds, remoteLogs]) => {
              if (remote) {
                setPatientProfile(remote);
                savePatientProfile(remote);
              }
              if (remoteMeds && remoteMeds.length > 0) {
                setMedications(remoteMeds);
              }
              if (remoteLogs && remoteLogs.length > 0) {
                setLogs(remoteLogs);
              }
            })
            .finally(() => setIsSyncing(false));
          setActiveView('elder');
          setAppStage('elder');
        }}
      />
    );
  }

  if (appStage === 'caregiver_login') {
    return (
      <CaregiverLogin
        onBack={() => setAppStage('select')}
        onAuthenticated={() => {
          setActiveView('caregiver');
          setAppStage('caregiver');
          const supabase = getSupabaseClient();
          if (!supabase) return;
          void supabase.auth.getUser().then(({ data: { user } }) => {
            if (!user) return;
            const caregiverId = user.id;
            const pid = patientProfile.patientId;
            setSyncContext({ caregiverId, patientId: pid });
            setIsSyncing(true);
            void Promise.all([
              fetchPatientProfileFromSupabase(caregiverId, pid),
              fetchMedicationsFromSupabase(caregiverId, pid),
              fetchAdherenceLogsFromSupabase(caregiverId, pid),
            ])
              .then(([remoteProfile, remoteMeds, remoteLogs]) => {
                if (remoteProfile) {
                  setPatientProfile(remoteProfile);
                  savePatientProfile(remoteProfile);
                }
                if (remoteMeds) {
                  setMedications(remoteMeds);
                }
                if (remoteLogs) {
                  setLogs(remoteLogs);
                }
              })
              .finally(() => setIsSyncing(false));
          });
        }}
      />
    );
  }

  const effectiveMedications = medications.map((m) => ({
    ...m,
    status: computeDynamicMedStatus(m, nowMs, demoTimeLock),
  }));

  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg-canvas)] text-[var(--text-87)] transition-colors duration-200">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-[var(--primary)] focus:px-4 focus:py-2 focus:text-xs focus:font-bold focus:text-[var(--primary-on-solid)]"
      >
        Skip to main content
      </a>
      <Navbar
        activeView={activeView}
        onChangeView={(nextView) => {
          if (nextView === 'caregiver') {
            stopAlarm();
            voice.stopSpeaking();
            voice.stopListening();
          }
          setActiveView(nextView);
        }}
        theme={theme}
        onToggleTheme={cycleTheme}
        language={language}
        onChangeLanguage={setLanguage}
        simulateMiss={simulateMiss}
        onToggleSimulateMiss={handleToggleSimulateMiss}
        demoTimeLock={demoTimeLock}
        onToggleDemoTimeLock={() => setDemoTimeLock((v) => !v)}
        patientId={patientProfile.patientId}
        isSynced={Boolean(syncContext)}
        notificationPermission={notificationPermission}
        onEnableAlerts={() => void handleEnableAlerts()}
        onTestSound={() => void handleTestSoundCycle()}
        testSoundNotice={testSoundNotice}
      />

      <main id="main-content" className="flex-1">
        {activeView === 'elder' ? (
          <ElderView
            medications={effectiveMedications}
            language={language}
            patientProfile={patientProfile}
            onChangeLanguage={setLanguage}
            simulateMiss={simulateMiss}
            isOffline={isOffline}
            isSpeaking={voice.isSpeaking}
            isListening={voice.isListening}
            voiceEngine={voice.voiceEngine}
            voiceNotice={voice.voiceNotice}
            lastTranscript={voice.lastTranscript}
            lockoutWarning={lockoutWarning}
            emergencySent={emergencySent}
            lastUndo={
              lastUndo
                ? {
                    medName: lastUndo.medName,
                    actionType: lastUndo.actionType,
                  }
                : null
            }
            onReadAloud={handleReadAloud}
            onStopSpeaking={voice.stopSpeaking}
            onToggleListen={handleToggleListen}
            onLocateMedication={handleLocateMedication}
            onSpeakText={(text) => void voice.speak(text, language)}
            onStartFreeformListen={handleStartFreeformListen}
            onMarkTaken={(id) => handleMarkTaken(id, false)}
            onSnooze={(id) => handleSnooze(id, false)}
            onMarkNotTaken={(id) => handleMarkNotTaken(id, false)}
            onLockedDoseAttempt={handleLockedDoseAttempt}
            onUndoLastAction={handleUndoLastAction}
            onAlertFamily={handleAlertFamily}
            onCancelAlertFamily={handleCancelAlertFamily}
            snoozeUntilMap={snoozeUntilMap}
            nowMs={nowMs}
            activeReminderBanner={isElderModeActive ? activeReminderBanner : null}
            onDismissReminderBanner={stopAlarm}
            onPreviewUpcomingDose={(med) => {
              if (isElderModeActive) {
                void unlockElderAudio();
              }
              notifyAndChime('UPCOMING_5M', med, patientProfile.patientName, {
                playSound: isElderModeActive,
              });
            }}
            isSyncing={isSyncing}
            onUnpair={() => {
              localStorage.removeItem(ELDER_PAIRING_STORAGE_KEY);
              setSyncContext(null);
              setAppStage('select');
            }}
          />
        ) : (
          <CaregiverConsole
            language={language}
            medications={effectiveMedications}
            logs={logs}
            patientProfile={patientProfile}
            onUpdatePatientProfile={handleUpdatePatientProfile}
            onUpdateStorageLocation={handleUpdateStorageLocation}
            simulateMiss={simulateMiss}
            escalationStatus={escalationStatus}
            isScanning={isScanning}
            activePresetId={activePresetId}
            uploadedFileName={uploadedFileName}
            onSelectPreset={handleSelectPreset}
            onApplyMedications={handleApplyMedications}
            onFileSelected={handleFileSelected}
            onClearScan={handleClearScan}
            onRefillStock={handleRefillStock}
            onAddMedication={(med) => {
              saveMedExtrasToLocalCache(
                [med],
                syncContext
                  ? `${syncContext.caregiverId}:${syncContext.patientId}`
                  : 'local'
              );
              setMedications((prev) =>
                prev.some((m) => m.id === med.id)
                  ? prev.map((m) => (m.id === med.id ? med : m))
                  : [...prev, med]
              );
              if (syncContext) {
                void upsertSingleMedicationToSupabase(
                  syncContext.caregiverId,
                  syncContext.patientId,
                  med
                );
              }
            }}
            onDeleteMedication={(medId) => {
              setMedications((prev) => prev.filter((m) => m.id !== medId));
              if (syncContext) {
                void deleteMedicationFromSupabase(
                  syncContext.caregiverId,
                  syncContext.patientId,
                  medId
                );
              }
            }}
            onResetSchedule={handleResetSchedule}
            onClearSchedule={handleClearSchedule}
            onClearLogs={() => setLogs([])}
          />
        )}
      </main>
    </div>
  );
}
